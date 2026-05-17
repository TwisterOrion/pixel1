/**
 * Dragon Arena — Booking Page Logic
 * Auth state toggle, form handling, animations
 */

document.addEventListener("DOMContentLoaded", () => {
  // === 1. ПРОВЕРКА АВТОРИЗАЦИИ ===
  const isLoggedIn = localStorage.getItem("dragonArena_auth") === "true";

  const promptEl = document.getElementById("booking-auth-prompt");
  const formContainer = document.getElementById("booking-form-container");
  const usernameEl = document.getElementById("booking-username");

  // === 2. ФУНКЦИЯ АНИМАЦИИ (Staggered Entrance) ===
  function animateElements(container, delayStart = 100) {
    // Находим все элементы, которые нужно анимировать внутри контейнера
    const elements = container.querySelectorAll(".booking-anim");

    elements.forEach((el, index) => {
      // Сначала сбрасываем видимость, если переключаем туда-сюда
      el.classList.remove("is-visible");

      // Через небольшую задержку добавляем класс видимости
      setTimeout(
        () => {
          el.classList.add("is-visible");
        },
        delayStart + index * 80,
      ); // 80мс задержка между каждым элементом
    });
  }

  // === 3. ОТРИСОВКА СОСТОЯНИЯ ===
  function renderAuthState() {
    if (isLoggedIn) {
      // Показываем форму, скрываем приглашение
      promptEl.classList.remove("active");
      promptEl.style.display = "none";

      formContainer.classList.add("active");
      formContainer.style.display = "block";

      // Подставляем имя
      const savedName =
        localStorage.getItem("dragonArena_userName") || "Геймер";
      if (usernameEl) usernameEl.textContent = savedName;

      // === ЗАПУСК АНИМАЦИИ ФОРМЫ ===
      // Даем браузеру 50мс на отрисовку display: block, затем анимируем
      setTimeout(() => animateElements(formContainer), 50);
    } else {
      // Показываем приглашение, скрываем форму
      formContainer.classList.remove("active");
      formContainer.style.display = "none";

      promptEl.classList.add("active");
      promptEl.style.display = "block";

      // Можно добавить анимацию и для карточки "Войдите"
      animateElements(promptEl);
    }
  }

  // Инициализация при загрузке
  renderAuthState();

  // === 4. ДЕФОЛТНЫЕ ЗНАЧЕНИЯ ДАТЫ И ВРЕМЕНИ ===
  const dateInput = document.querySelector('input[name="date"]');
  const timeInput = document.querySelector('input[name="time"]');

  if (dateInput) {
    const today = new Date().toISOString().split("T")[0];
    dateInput.min = today;
    dateInput.value = today;
  }

  if (timeInput) {
    const now = new Date();
    now.setHours(now.getHours() + 1);
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    timeInput.value = `${hours}:${minutes}`;
  }

  // === 5. ОБРАБОТКА ФОРМЫ ===
  const bookingForm = document.getElementById("bookingForm");
  const successModal = document.getElementById("bookingSuccessModal");
  const modalClose = document.getElementById("modalClose");
  const submitBtn = bookingForm?.querySelector(".form-submit");

  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();

      submitBtn.textContent = "Обработка...";
      submitBtn.disabled = true;
      submitBtn.style.opacity = "0.7";

      setTimeout(() => {
        if (successModal) successModal.classList.add("active");
        bookingForm.reset();
        // Возврат дефолтов (упрощенно)
        if (dateInput) {
          const t = new Date().toISOString().split("T")[0];
          dateInput.value = t;
        }

        submitBtn.textContent = "Подтвердить бронь";
        submitBtn.disabled = false;
        submitBtn.style.opacity = "1";
      }, 1500);
    });
  }

  // Закрытие модалки
  if (modalClose) {
    modalClose.addEventListener("click", () => {
      successModal?.classList.remove("active");
    });
  }
  if (successModal) {
    successModal.addEventListener("click", (e) => {
      if (e.target === successModal) successModal.classList.remove("active");
    });
  }

  // === DEV TOOL ===
  window.toggleAuth = function () {
    const current = localStorage.getItem("dragonArena_auth") === "true";
    localStorage.setItem("dragonArena_auth", !current);
    localStorage.setItem("dragonArena_userName", "Алексей");
    renderAuthState(); // Перерисовка с анимацией
  };

  console.log("📅 Booking page loaded. Type toggleAuth() in console.");
});
