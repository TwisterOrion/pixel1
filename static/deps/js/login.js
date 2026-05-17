/**
 * Dragon Arena — Login Page Scripts
 * Каскадное появление + валидация формы
 */

document.addEventListener("DOMContentLoaded", () => {
  const wrapper = document.querySelector(".login-wrapper");
  if (!wrapper) return;

  // 1. КАСКАДНОЕ ПОЯВЛЕНИЕ
  const animatedElements = wrapper.querySelectorAll(
    ".login-title, .login-subtitle, .login-form > *, .login-register-link",
  );

  animatedElements.forEach((el, index) => {
    el.classList.add("js-animate");
    setTimeout(
      () => {
        el.classList.add("is-visible");
      },
      150 * index + 100,
    );
  });

  // 2. ЛОГИКА ФОРМЫ
  const form = document.getElementById("loginForm");
  if (!form) return;

  const passInput = form.querySelector('input[name="password"]');
  const toggleBtn = form.querySelector(".toggle-password");
  const submitBtn = form.querySelector(".form-submit");

  // Переключение видимости пароля
  if (toggleBtn && passInput) {
    toggleBtn.addEventListener("click", () => {
      const isPassword = passInput.type === "password";
      passInput.type = isPassword ? "text" : "password";
      toggleBtn.classList.toggle("active", isPassword);
    });
  }

  // Отправка формы
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const login = form.querySelector('input[name="login"]').value.trim();
    const password = passInput.value;

    if (!login || !password) {
      alert("⚠️ Пожалуйста, заполните все поля");
      return;
    }

    submitBtn.textContent = "Вход...";
    submitBtn.disabled = true;
    submitBtn.style.opacity = "0.7";

    setTimeout(() => {
      alert("✅ Успешный вход! Перенаправление в личный кабинет...");
      submitBtn.textContent = "Войти";
      submitBtn.disabled = false;
      submitBtn.style.opacity = "1";
    }, 1200);
  });
});
