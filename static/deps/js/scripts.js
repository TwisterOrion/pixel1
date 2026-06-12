/**
 * Dragon Arena - Main Scripts
 * Компьютерный клуб - интерактив сайта
 */

/**
 * Автоматическая подсветка активной страницы в навигации
 */
document.addEventListener("DOMContentLoaded", () => {
  const currentPath = window.location.pathname;
  const navLinks = document.querySelectorAll(".nav a");

  navLinks.forEach((link) => {
    link.classList.remove("nav-active");

    // link.pathname автоматически возвращает только путь (без домена, якорей и параметров)
    const linkPath = link.pathname;

    // Нормализуем: убираем конечный слеш, который Django добавляет по умолчанию
    const currentNorm = currentPath.replace(/\/$/, "") || "/";
    const linkNorm = linkPath.replace(/\/$/, "") || "/";

    if (currentNorm === linkNorm) {
      link.classList.add("nav-active");
    }
  });
});

// Ждём полной загрузки DOM перед выполнением
document.addEventListener("DOMContentLoaded", () => {
  // ===== 1. HEADER: эффект при скролле =====
  const header = document.getElementById("header");
  if (header) {
    window.addEventListener(
      "scroll",
      () => {
        header.classList.toggle("scrolled", window.scrollY > 50);
      },
      { passive: true },
    );
  }

  // ===== 2. МОБИЛЬНОЕ МЕНЮ =====
  const hamburger = document.getElementById("hamburger");
  const nav = document.getElementById("nav");

  if (hamburger && nav) {
    hamburger.addEventListener("click", () => {
      hamburger.classList.toggle("active");
      nav.classList.toggle("open");
      // Блокируем прокрутку фона при открытом меню
      document.body.style.overflow = nav.classList.contains("open")
        ? "hidden"
        : "";
    });

    // Закрываем меню при клике на ссылку
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        hamburger.classList.remove("active");
        nav.classList.remove("open");
        document.body.style.overflow = "";
      });
    });

    // Закрываем меню при клике вне его
    document.addEventListener("click", (e) => {
      if (
        nav.classList.contains("open") &&
        !nav.contains(e.target) &&
        !hamburger.contains(e.target)
      ) {
        hamburger.classList.remove("active");
        nav.classList.remove("open");
        document.body.style.overflow = "";
      }
    });
  }

  // ===== 3. АНИМАЦИЯ ПОЯВЛЕНИЯ (.reveal) =====
  // Проверяем поддержку IntersectionObserver
  if ("IntersectionObserver" in window) {
    const revealElements = document.querySelectorAll(".reveal");

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            // После появления можно отключить наблюдение для оптимизации
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1, // Срабатывает, когда видно 10% элемента
        rootMargin: "0px 0px -50px 0px", // Чуть раньше появления вьюпорта
      },
    );

    revealElements.forEach((el) => {
      revealObserver.observe(el);
    });

    console.log(
      `✅ Анимация .reveal подключена для ${revealElements.length} элементов`,
    );
  } else {
    // Фолбэк для старых браузеров: показываем всё сразу
    document.querySelectorAll(".reveal").forEach((el) => {
      el.classList.add("visible");
    });
    console.warn(
      "⚠️ IntersectionObserver не поддерживается, анимации отключены",
    );
  }

  // Фильтрация новостей
  document.addEventListener("DOMContentLoaded", () => {
    const buttons = document.querySelectorAll(".news-filter-btn");
    const cards = document.querySelectorAll(".news-card");

    buttons.forEach((btn) => {
      btn.addEventListener("click", function () {
        const filter = this.dataset.filter;

        // Переключаем active класс
        buttons.forEach((b) => b.classList.remove("active"));
        this.classList.add("active");

        // Показываем/скрываем карточки через opacity
        cards.forEach((card) => {
          const category = card.dataset.category;

          if (filter === "all" || category === filter) {
            card.classList.remove("is-hidden");
            card.style.opacity = "1";
            card.style.transform = "translateY(0)";
          } else {
            card.classList.add("is-hidden");
            card.style.opacity = "0";
            card.style.transform = "translateY(10px)";
          }
        });
      });
    });
  });

  // ===== 4. ФОРМА БРОНИРОВАНИЯ =====
  // const bookingForm = document.getElementById("bookingForm");
  // const successModal = document.getElementById("successModal");
  // const modalClose = document.getElementById("modalClose");

  // if (bookingForm) {
  //   // Установка минимальной даты = сегодня
  //   const dateInput = bookingForm.querySelector('input[type="date"]');
  //   if (dateInput) {
  //  dateInput.value = today;
  //   }     const today = new Date().toISOString().split("T")[0];
  //     dateInput.min = today;
  //   

  //   // Установка времени по умолчанию
  //   const timeInput = bookingForm.querySelector('input[type="time"]');
  //   if (timeInput) {
  //     const now = new Date();
  //     const hours = String(now.getHours()).padStart(2, "0");
  //     const minutes = String(now.getMinutes()).padStart(2, "0");
  //     timeInput.value = `${hours}:${minutes}`;
  //   }

  //   // Обработка отправки формы
  //   bookingForm.addEventListener("submit", (e) => {
  //     e.preventDefault();

  //     // Здесь можно добавить AJAX-отправку на сервер
  //     // fetch('/api/booking', { method: 'POST', body: new FormData(bookingForm) })

  //     // Пока просто показываем модальное окно
  //     if (successModal) {
  //       successModal.classList.add("active");
  //     }
  //     bookingForm.reset();
  //   });
  // }

  // // Закрытие модального окна
  // if (modalClose && successModal) {
  //   modalClose.addEventListener("click", () => {
  //     successModal.classList.remove("active");
  //   });
  // }

  // if (successModal) {
  //   // Закрытие по клику вне окна
  //   successModal.addEventListener("click", (e) => {
  //     if (e.target === successModal) {
  //       successModal.classList.remove("active");
  //     }
  //   });

  //   // Закрытие по Escape
  //   document.addEventListener("keydown", (e) => {
  //     if (e.key === "Escape" && successModal.classList.contains("active")) {
  //       successModal.classList.remove("active");
  //     }
  //   });
  // }

  // ===== 5. ПЛАВНЫЙ СКРОЛЛ ПО ЯКОРЯМ =====
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const href = this.getAttribute("href");
      // Пропускаем, если ссылка только на #
      if (href === "#") return;

      e.preventDefault();
      const target = document.querySelector(href);

      if (target) {
        // Учитываем высоту фиксированного хедера
        const headerOffset = 80;
        const elementPosition = target.getBoundingClientRect().top;
        const offsetPosition =
          elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });
      }
    });
  });

  // ===== 6. АНИМАЦИЯ СЧЁТЧИКОВ В HERO =====
  const statNumbers = document.querySelectorAll(".hero-stat-number");

  if (statNumbers.length > 0 && "IntersectionObserver" in window) {
    const animateCounter = (element) => {
      const text = element.textContent.trim();
      // Обрабатываем числа с "+" в конце (например, "50+")
      const match = text.match(/^(\d+)(\+?)$/);
      if (!match) return;

      const num = parseInt(match[1]);
      const suffix = match[2] || "";
      let current = 0;
      const increment = Math.ceil(num / 30);
      const duration = 1000; // 1 секунда
      const stepTime = duration / (num / increment);

      const timer = setInterval(() => {
        current += increment;
        if (current >= num) {
          current = num;
          clearInterval(timer);
        }
        element.textContent = current + suffix;
      }, stepTime);
    };

    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 },
    );

    statNumbers.forEach((el) => counterObserver.observe(el));
  }

  // ===== 7. КНОПКА КОРЗИНЫ (заглушка) =====
  const cartBtn = document.getElementById("cartBtn");
  if (cartBtn) {
    cartBtn.addEventListener("click", (e) => {
      e.preventDefault();
      alert(
        '🛒 Раздел "Мерч" в разработке! Скоро здесь появятся футболки, кружки и стикеры с логотипом Dragon Arena.',
      );
    });
  }

  // ===== 8. PARTICLES В HERO (декоративные частицы) =====
  const particlesContainer = document.getElementById("particles");
  if (particlesContainer) {
    const particleCount = 25;

    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement("div");
      particle.classList.add("particle");

      // Случайные параметры
      const size = 2 + Math.random() * 3;
      const left = Math.random() * 100;
      const delay = Math.random() * 6;
      const duration = 4 + Math.random() * 4;

      particle.style.cssText = `
                width: ${size}px;
                height: ${size}px;
                left: ${left}%;
                animation-delay: ${delay}s;
                animation-duration: ${duration}s;
            `;

      particlesContainer.appendChild(particle);
    }
  }

  // Лог подтверждения загрузки
  console.log("🎮 Dragon Arena scripts loaded successfully");
});

// 
function copyShareLink(btn) {
  const input = btn.previousElementSibling;

  // Выделяем текст
  input.select();
  input.setSelectionRange(0, 99999); // Для мобильных устройств

  // Копируем в буфер
  navigator.clipboard
    .writeText(input.value)
    .then(() => {
      // Визуальная обратная связь
      const originalHTML = btn.innerHTML;
      btn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="#22C55E" stroke-width="2" style="width:16px;height:16px">
                <polyline points="20 6 9 17 4 12"/>
            </svg>
            <span style="color:#22C55E">Скопировано!</span>
        `;

      // Возвращаем исходное состояние через 2 секунды
      setTimeout(() => {
        btn.innerHTML = originalHTML;
      }, 2000);
    })
    .catch(() => {
      // Фоллбэк для старых браузеров
      document.execCommand("copy");
    });
}

//Загрузить еще
// === ФУНКЦИЯ АКТИВАЦИИ АНИМАЦИИ ===
function activateReveal() {
    // Находим все .reveal, у которых ещё нет класса .active
    document.querySelectorAll('.reveal:not(.active)').forEach(el => {
        // Небольшая задержка для каждого элемента создаёт "каскадный" эффект
        setTimeout(() => {
            el.classList.add('active');
        }, 50); 
    });
}

// === ЗАПУСК ПРИ ЗАГРУЗКЕ СТРАНИЦЫ ===
window.addEventListener('DOMContentLoaded', () => {
    // Ждём 100мс, чтобы браузер точно отрисовал DOM
    setTimeout(activateReveal, 100);
});

// === ТВОЙ КОД КНОПКИ "ЗАГРУЗИТЬ ЕЩЁ" ===
document.addEventListener('DOMContentLoaded', function() {
    const loadMoreBtn = document.getElementById('load-more-btn');
    const newsContainer = document.getElementById('news-container');

    if (!loadMoreBtn || !newsContainer) return;

    loadMoreBtn.addEventListener('click', function() {
        const page = parseInt(this.dataset.page) || 1;
        const url = this.dataset.url;
        const category = this.dataset.category || '';
        const btn = this;

        let fetchUrl = `${url}?page=${page}`;
        if (category) fetchUrl += `&category=${encodeURIComponent(category)}`;

        btn.disabled = true;
        btn.innerHTML = 'ЗАГРУЗКА...';

        fetch(fetchUrl)
            .then(res => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json();
            })
            .then(data => {
                if (!data.html) throw new Error('Пустой ответ');

                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = data.html;

                // Добавляем класс .reveal новым карточкам ДО вставки в DOM
                tempDiv.querySelectorAll('.news-card').forEach(card => {
                    card.classList.add('reveal');
                });

                // Вставляем в контейнер
                while (tempDiv.firstChild) {
                    newsContainer.appendChild(tempDiv.firstChild);
                }

                // 👇 САМОЕ ВАЖНОЕ: запускаем анимацию для новых элементов
                setTimeout(activateReveal, 50);

                // Обновляем кнопку
                if (data.has_more) {
                    btn.dataset.page = page + 1;
                    btn.disabled = false;
                    btn.innerHTML = 'ЗАГРУЗИТЬ ЕЩЁ ▼';
                } else {
                    const wrapper = btn.closest('.load-more-container');
                    if (wrapper) wrapper.remove();
                    else btn.remove();
                }
            })
            .catch(err => {
                console.error('Ошибка загрузки:', err);
                btn.disabled = false;
                btn.innerHTML = 'ОШИБКА ЗАГРУЗКИ';
            });
    });
});

// АНИМАЦИЯ КНОПКИ ПОЛЬЗОВАТЕЛЯ
document.addEventListener("DOMContentLoaded", () => {
  const wrapper = document.querySelector(".user-dropdown-wrapper");
  const trigger = wrapper.querySelector(".user-trigger");

  // Открытие/закрытие по клику
  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = wrapper.classList.contains("open");
    wrapper.classList.toggle("open");
    trigger.setAttribute("aria-expanded", !isOpen);
  });

  // Закрытие при клике вне меню
  document.addEventListener("click", (e) => {
    if (!wrapper.contains(e.target) && wrapper.classList.contains("open")) {
      wrapper.classList.remove("open");
      trigger.setAttribute("aria-expanded", "false");
    }
  });

  // Закрытие по Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && wrapper.classList.contains("open")) {
      wrapper.classList.remove("open");
      trigger.setAttribute("aria-expanded", "false");
      trigger.focus();
    }
  });
});

// Автоудаление тостов через 10 секунд
document.addEventListener('DOMContentLoaded', () => {
    const toasts = document.querySelectorAll('.toast');
    toasts.forEach((toast, index) => {
        // Задержка для плавного появления, если несколько сообщений
        setTimeout(() => {
            setTimeout(() => removeToast(toast.querySelector('.toast-close')), 7000);
        }, index * 100);
    });
});

function removeToast(btn) {
    const toast = btn.closest('.toast');
    if (!toast) return;
    
    // Анимация исчезновения
    toast.style.transition = 'opacity 0.3s, transform 0.3s';
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-10px) scale(0.95)';
    
    // Удаляем из DOM после анимации
    setTimeout(() => toast.remove(), 300);
}
