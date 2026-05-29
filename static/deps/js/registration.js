/**
 * Dragon Arena — Register Page Scripts
 * Каскадное появление (Staggered Entrance) + Валидация
 */

document.addEventListener("DOMContentLoaded", () => {
  const wrapper = document.querySelector(".register-wrapper");
  if (!wrapper) {
    console.error("❌ Wrapper .register-wrapper not found!");
    return;
  }

  // 1. КАСКАДНОЕ ПОЯВЛЕНИЕ
  // Ищем конкретные классы, которые есть в HTML: заголовки, ряды формы, кнопку, ссылку
  const animatedElements = wrapper.querySelectorAll(
    ".register-title, .register-subtitle, .form-row, .form-submit, .form-note, .register-login-link",
  );

  if (animatedElements.length === 0) {
    console.warn("⚠️ Animation elements not found. Check HTML classes.");
  }

  animatedElements.forEach((el, index) => {
    // Добавляем базовый класс скрытия
    el.classList.add("js-animate");

    // Запускаем таймер для плавного появления
    // Задержка увеличивается на 100мс для каждого следующего элемента
    setTimeout(
      () => {
        el.classList.add("is-visible");
      },
      100 * index + 150,
    );
  });

  // 2. ЛОГИКА ФОРМЫ (Валидация и маска)
  const form = document.getElementById("registerForm");
  if (!form) return;

  const passInput = form.querySelector('input[name="password"]');
  const passConfirm = form.querySelector('input[name="password_confirm"]');
  const phoneInput = form.querySelector('input[name="phone"]');
  const submitBtn = form.querySelector(".form-submit");

  // Маска телефона (+7 ...)
  if (phoneInput) {
    phoneInput.addEventListener("input", (e) => {
      let value = e.target.value.replace(/\D/g, "");
      if (value.length > 0) {
        if (value[0] === "7" || value[0] === "8") value = value.substring(1);
        let formatted = "+7";
        if (value.length > 0) formatted += " (" + value.substring(0, 3);
        if (value.length >= 3) formatted += ") " + value.substring(3, 6);
        if (value.length >= 6) formatted += "-" + value.substring(6, 8);
        if (value.length >= 8) formatted += "-" + value.substring(8, 10);
        e.target.value = formatted;
      }
    });
  }

  // Проверка совпадения паролей
  function validatePasswords() {
    if (passConfirm.value && passInput.value !== passConfirm.value) {
      passConfirm.setCustomValidity("Пароли не совпадают");
    } else {
      passConfirm.setCustomValidity("");
    }
  }

  if (passInput) passInput.addEventListener("input", validatePasswords);
  if (passConfirm) passConfirm.addEventListener("input", validatePasswords);

  // Отправка формы
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (passInput.value !== passConfirm.value) {
      passConfirm.focus();
      passConfirm.reportValidity();
      return;
    }

    submitBtn.textContent = "Регистрация...";
    submitBtn.disabled = true;

    setTimeout(() => {
      alert("✅ Аккаунт успешно создан!\nДобро пожаловать в Dragon Arena.");
      form.reset();
      submitBtn.textContent = "Создать аккаунт";
      submitBtn.disabled = false;
    }, 1200);
  });

  console.log("📝 Register scripts loaded successfully");
});

// Анимация появления элементов при скролле
function reveal() {
    var reveals = document.querySelectorAll(".reveal");
    
    for (var i = 0; i < reveals.length; i++) {
        var windowHeight = window.innerHeight;
        var elementTop = reveals[i].getBoundingClientRect().top;
        var elementVisible = 150;
        
        if (elementTop < windowHeight - elementVisible) {
            reveals[i].classList.add("visible");
        }
    }
}

window.addEventListener("scroll", reveal);
// Вызови сразу при загрузке
reveal();