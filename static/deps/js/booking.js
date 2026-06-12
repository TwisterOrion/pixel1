/**
 * Dragon Arena — Booking Page Logic
 * Интерактивная карта, промокоды, динамический расчёт
 */

document.addEventListener("DOMContentLoaded", () => {
  // === 1. АНИМАЦИЯ ПОЯВЛЕНИЯ ===
  function animateElements(container, delayStart = 100) {
    if (!container) return;
    const elements = container.querySelectorAll(".booking-anim");
    elements.forEach((el, index) => {
      el.classList.remove("is-visible");
      setTimeout(
        () => {
          el.classList.add("is-visible");
        },
        delayStart + index * 80,
      );
    });
  }

  // Запускаем анимацию для формы
  const formContainer = document.getElementById("booking-form-container");
  if (formContainer) {
    animateElements(formContainer);
  }

  // === 2. ЭЛЕМЕНТЫ ФОРМЫ ===
  const zoneSelect = document.getElementById("id_zone");
  const subzoneSelect = document.getElementById("id_subzone");
  const subzoneGroup = document.getElementById("subzoneGroup");
  const openMapBtn = document.getElementById("openMapBtn");
  const pcInput = document.getElementById("id_pc");
  const selectedPcText = document.getElementById("selectedPcText");
  const durationSelect = document.getElementById("id_duration");
  const dateInput = document.getElementById("id_date");
  const timeInput = document.getElementById("id_start_time");
  const totalSumEl = document.getElementById("totalSum");
  const promoInput = document.getElementById("id_promo_code_input");
  const applyPromoBtn = document.getElementById("applyPromoBtn");
  const promoMessage = document.getElementById("promoMessage");

  // === 3. СОСТОЯНИЕ ===
  let zonesData = window.zonesData || [];
  let currentZoneId = null;
  let currentSubzoneId = null;
  let currentPricePerHour = 0;
  let appliedPromo = null; // { type: 'percent'|'fixed', value: number }
  let bookedPcs = [];

// === 3.1. АВТОМАТИЧЕСКАЯ УСТАНОВКА ТЕКУЩЕЙ ДАТЫ И ВРЕМЕНИ ===
if (dateInput) {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    
    // Формат YYYY-MM-DD для input type="date"
    dateInput.value = `${year}-${month}-${day}`;
    
    console.log('✅ Текущая дата установлена:', dateInput.value);
}

// Автоматическая установка текущего времени (округлённого до 30 мин)
// Функция для генерации часов
function generateTimeOptions() {
  if (!timeInput || timeInput.tagName !== "SELECT") return;

  const selectedDate = dateInput?.value;
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  let startHour = 0;
  let startMinute = 0;

  // Если сегодня - начинаем с текущего времени + 30 мин
  if (selectedDate === todayStr) {
    const now = new Date();
    startHour = now.getHours();
    startMinute = now.getMinutes() + 30;

    if (startMinute >= 60) {
      startHour += Math.floor(startMinute / 60);
      startMinute = startMinute % 60;
    }

    // Округляем до 30 минут
    if (startMinute > 0 && startMinute <= 30) {
      startMinute = 30;
    } else if (startMinute > 30) {
      startMinute = 0;
      startHour += 1;
    }
  }

  // Очищаем select
  timeInput.innerHTML =
    '<option value="" disabled selected>Выберите время</option>';

    // Генерируем варианты с шагом 30 минут (начиная с 10:00)
    for (let hour = Math.max(startHour, 10); hour < 23; hour++) {
      const startMin = hour === Math.max(startHour, 10) ? startMinute : 0;
      for (let minute = startMin; minute < 60; minute += 30) {
        const timeStr = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
        const option = document.createElement("option");
        option.value = timeStr;
        option.textContent = timeStr;
        timeInput.appendChild(option);
      }
    }

  console.log("✅ Время сгенерировано, начало:", `${startHour}:${startMinute}`);
}

// Генерируем при загрузке
generateTimeOptions();

// Обновляем при изменении даты
if (dateInput) {
    dateInput.addEventListener('change', generateTimeOptions);
}

// Устанавливаем первое доступное время
if (timeInput && timeInput.options.length > 1) {
    timeInput.selectedIndex = 1;
}

const formRow = subzoneGroup?.closest(".form-row");

if (subzoneGroup && formRow) {
  function updateFormLayout() {
    if (subzoneGroup.style.display === "none") {
      formRow.style.gridTemplateColumns = "1fr";
    } else {
      formRow.style.gridTemplateColumns = "1fr 1fr";
    }
  }

  const observer = new MutationObserver(updateFormLayout);
  observer.observe(subzoneGroup, {
    attributes: true,
    attributeFilter: ["style"],
  });

  updateFormLayout();

  console.log("✅ Layout observer установлен");
}

  // === 4. ОБРАБОТКА ВЫБОРА ЗОНЫ ===
  if (zoneSelect) {
    zoneSelect.addEventListener("change", function () {
      currentZoneId = parseInt(this.value) || null;
      currentSubzoneId = null;
      resetPcSelection();

      const zone = zonesData.find((z) => z.id === currentZoneId);
      if (!zone) {
        currentPricePerHour = 0;
        calculateTotal();
        return;
      }

      currentPricePerHour = zone.price || 0;

      // Если есть подзоны — показываем выбор
      if (zone.subzones && zone.subzones.length > 0) {
        if (subzoneGroup) {
          subzoneGroup.style.display = "block";
          subzoneSelect.innerHTML =
            '<option value="" disabled selected>Выберите подзону</option>';
          subzoneSelect.disabled = false;

          zone.subzones.forEach((subzone) => {
            const option = document.createElement("option");
            option.value = subzone.id;
            option.textContent = subzone.name;
            subzoneSelect.appendChild(option);
          });
        }
        if (openMapBtn) openMapBtn.disabled = true;
      } else {
        // Нет подзон — сразу разблокируем карту
        if (subzoneGroup) {
          subzoneGroup.style.display = "none";
          subzoneSelect.innerHTML = '<option value=""></option>';
          subzoneSelect.disabled = true;
        }
        if (openMapBtn) openMapBtn.disabled = false;
      }

      calculateTotal();
    });
  }

  // === 5. ОБРАБОТКА ВЫБОРА ПОДЗОНЫ ===
  if (subzoneSelect) {
    subzoneSelect.addEventListener("change", function () {
      currentSubzoneId = parseInt(this.value) || null;
      resetPcSelection();

      if (currentSubzoneId) {
        if (openMapBtn) openMapBtn.disabled = false;
      }
    });
  }

// === 6. ОТКРЫТИЕ КАРТЫ ===
if (openMapBtn) {
    openMapBtn.addEventListener("click", async () => {
        if (!currentZoneId) {
            alert("Сначала выберите зону");
            return;
        }

        if (!dateInput?.value || !timeInput?.value || !durationSelect?.value) {
            alert("Пожалуйста, сначала выберите дату, время и длительность");
            return;
        }

        await loadBookedPcs();
        renderMap();

        const mapModal = document.getElementById("mapModal");
        if (mapModal) {
            mapModal.classList.add('active'); // Добавляем класс
            mapModal.style.display = "flex";
        }
    });
}

// === 7. ЗАКРЫТИЕ КАРТЫ ===
const closeMapBtn = document.getElementById("closeMapBtn");
const cancelMapBtn = document.getElementById("cancelMapBtn");
const confirmMapBtn = document.getElementById("confirmMapBtn");
const mapModal = document.getElementById("mapModal");

function closeMap() {
    if (mapModal) {
        mapModal.classList.remove('active'); // Убираем класс
        mapModal.style.display = "none";
    }
}

if (closeMapBtn) closeMapBtn.addEventListener("click", closeMap);
if (cancelMapBtn) cancelMapBtn.addEventListener("click", closeMap);
if (mapModal) {
    mapModal.addEventListener("click", (e) => {
        if (e.target === mapModal) closeMap();
    });
}

  // === 8. ПОДТВЕРЖДЕНИЕ ВЫБОРА МЕСТА ===
  let selectedPc = null;

  if (confirmMapBtn) {
    confirmMapBtn.addEventListener("click", () => {
      if (!selectedPc) return;

      if (pcInput) pcInput.value = selectedPc.id;
      if (selectedPcText) {
        const zoneName = selectedPc.zone_name || "";
        const pcNumber = selectedPc.number.toString().padStart(2, "0");
        selectedPcText.textContent = `${zoneName} — Место ${pcNumber}`;
        selectedPcText.style.color = "#fff";
      }
      closeMap();
    });
  }

  // === 9. ЗАГРУЗКА ЗАНЯТЫХ PC (AJAX) ===
  async function loadBookedPcs() {
    if (!dateInput || !timeInput || !durationSelect) {
      bookedPcs = [];
      return;
    }

    const params = new URLSearchParams({
      zone_id: currentZoneId,
      subzone_id: currentSubzoneId || "",
      date: dateInput.value,
      start_time: timeInput.value,
      duration: durationSelect.value,
    });

    try {
      const response = await fetch(`${window.bookingApi.bookedPcs}?${params}`);
      if (!response.ok) throw new Error("Ошибка загрузки");
      bookedPcs = await response.json();
    } catch (error) {
      console.error("Ошибка загрузки занятых мест:", error);
      bookedPcs = [];
    }
  }

// === 10. ОТРИСОВКА КАРТЫ ===
function renderMap() {
    const mapContainer = document.getElementById("mapContainer");
    if (!mapContainer) return;

    mapContainer.innerHTML = "";
    selectedPc = null;
    if (confirmMapBtn) confirmMapBtn.disabled = true;

    let pcs = [];
    const zone = zonesData.find((z) => z.id === currentZoneId);
    if (!zone) return;

    if (currentSubzoneId) {
        const subzone = zone.subzones.find((sz) => sz.id === currentSubzoneId);
        if (subzone) pcs = subzone.pcs || [];
    } else {
        if (zone.subzones && zone.subzones.length > 0) {
            zone.subzones.forEach((sz) => {
                pcs = pcs.concat(sz.pcs || []);
            });
        } else if (zone.pcs) {
            pcs = zone.pcs;
        }
    }

    if (pcs.length === 0) {
        mapContainer.innerHTML =
            '<p style="text-align:center; color:#fff; padding:40px;">Нет доступных мест</p>';
        return;
    }

    const grid = document.createElement("div");
    grid.className = "map-grid";

    pcs.forEach((pc) => {
        // ✅ is_available === false означает "занят"
        const isBusy = pc.is_available === false;
        
        const pcElement = document.createElement("div");
        pcElement.className = `map-pc ${isBusy ? "busy" : "free"}`;
        pcElement.textContent = pc.number.toString().padStart(2, "0");
        
        // Подсказка
        pcElement.title = isBusy 
            ? `Место ${pc.number} — занято` 
            : `Место ${pc.number} — свободно`;

        // Кликабельно только если свободно
        if (!isBusy) {
            pcElement.addEventListener("click", function () {
                document.querySelectorAll(".map-pc.selected").forEach((el) => {
                    el.classList.remove("selected");
                });

                this.classList.add("selected");
                selectedPc = pc;
                if (confirmMapBtn) confirmMapBtn.disabled = false;
            });
        }

        grid.appendChild(pcElement);
    });

    mapContainer.appendChild(grid);
}

  // === 11. СБРОС ВЫБОРА PC ===
  function resetPcSelection() {
    if (pcInput) pcInput.value = "";
    if (selectedPcText) {
      selectedPcText.textContent = "Не выбрано";
      selectedPcText.style.color = "";
    }
    if (openMapBtn) openMapBtn.disabled = true;
    selectedPc = null;
  }

  // === 12. ПЕРЕРАСЧЁТ ЦЕНЫ (с учётом промокода) ===
  function calculateTotal() {
    if (!totalSumEl) return;

    const duration = parseInt(durationSelect?.value) || 0;
    let total = currentPricePerHour * duration;

    // Применяем промокод
    if (appliedPromo) {
      if (appliedPromo.type === "percent") {
        total = total * (1 - appliedPromo.value / 100);
      } else if (appliedPromo.type === "fixed") {
        total = Math.max(0, total - appliedPromo.value);
      }
    }

    totalSumEl.textContent = Math.round(total);
  }

  // Слушаем изменение длительности
  if (durationSelect) {
    durationSelect.addEventListener("change", calculateTotal);
  }

  // === 13. ПРОВЕРКА ПРОМОКОДА (AJAX) ===
  if (applyPromoBtn) {
    applyPromoBtn.addEventListener("click", function () {
      const code = promoInput?.value.trim().toUpperCase() || "";
      const btn = this;

      if (!code) {
        if (promoMessage) {
          promoMessage.className = "promo-message error";
          promoMessage.textContent = "Введите промокод";
        }
        return;
      }

      // UI состояние загрузки
      btn.disabled = true;
      btn.textContent = "...";
      if (promoMessage) {
        promoMessage.className = "promo-message info";
        promoMessage.textContent = "Проверка...";
      }

      // AJAX запрос к Django
      fetch(`${window.bookingApi.checkPromo}?code=${encodeURIComponent(code)}`)
        .then((response) => response.json())
        .then((data) => {
          if (data.valid) {
            appliedPromo = {
              type: data.discount_type,
              value: parseFloat(data.discount_value),
            };
            if (promoMessage) {
              promoMessage.className = "promo-message success";
              promoMessage.textContent = `✅ ${data.label} применена`;
            }
            btn.textContent = "Применено";
            if (promoInput) promoInput.disabled = true;
            calculateTotal();
          } else {
            appliedPromo = null;
            if (promoMessage) {
              promoMessage.className = "promo-message error";
              promoMessage.textContent = `❌ ${data.error || "Промокод недействителен"}`;
            }
            btn.disabled = false;
            btn.textContent = "Активировать";
            calculateTotal();
          }
        })
        .catch((error) => {
          console.error("Ошибка проверки промокода:", error);
          if (promoMessage) {
            promoMessage.className = "promo-message error";
            promoMessage.textContent = "Ошибка проверки промокода";
          }
          btn.disabled = false;
          btn.textContent = "Активировать";
        });
    });
  }

// === 14. ОБРАБОТКА ОТПРАВКИ ФОРМЫ ===
const bookingForm = document.getElementById("bookingForm");
// ДОБАВИТЬ ТЕКУЩУЮ ДАТУ И ВКЛЮЧИТЬ ОТОБРАЖЕНИЕ ТЕКУЩЕГО ЧАСА
if (bookingForm) {
  bookingForm.addEventListener("submit", function (e) {
    console.log("🔥 Форма отправляется");

    // 1. Перед проверкой снимаем disabled с subzone, если он заблокирован
    const subzoneField = document.getElementById("id_subzone");
    if (subzoneField && subzoneField.disabled) {
      subzoneField.disabled = false;
    }

    // 2. Проверяем, выбрано ли место на карте
    const pcValue = document.getElementById("id_pc")?.value;
    if (!pcValue) {
      e.preventDefault(); // блокируем отправку
      alert("Пожалуйста, выберите место на карте");
      return false;
    }

    // 3. Если всё хорошо – не мешаем, форма отправляется естественным путём
    // Визуальная обратная связь (опционально, без блокировки)
    const submitBtn = bookingForm.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.textContent = "Обработка...";
      submitBtn.disabled = true;
      submitBtn.style.opacity = "0.7";
    }
  });
}

  // === 15. ЛОГИНИНГ ===
  console.log("📅 Booking page loaded. Zones:", zonesData.length);
});
