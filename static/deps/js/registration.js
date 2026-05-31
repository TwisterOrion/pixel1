/**
 * Dragon Arena — Register Page Scripts
 * Каскадное появление (Staggered Entrance) + Валидация
 */

document.addEventListener("DOMContentLoaded", () => {
  // === Получаем элементы формы ===
  const form = document.getElementById("registerForm");
  const passInput = document.getElementById("id_password1");
  const passConfirm = document.getElementById("id_password2");
  const submitBtn = form ? form.querySelector(".form-submit") : null;

  // Проверка: если мы не на странице регистрации — выходим
  if (!form || !passInput || !passConfirm || !submitBtn) {
    console.log("⚠️ Элементы формы регистрации не найдены");
    return;
  }

  console.log("📝 Register scripts loaded successfully");

  // === Валидация телефона (маска +7) ===
  // const phoneInput = document.getElementById("id_number");
  // if (phoneInput) {
  //   phoneInput.addEventListener("input", (e) => {
  //     let value = e.target.value.replace(/\D/g, "");
  //     if (value.startsWith("7")) {
  //       value = value.slice(1);
  //     }
  //     if (value.startsWith("8")) {
  //       value = value.slice(1);
  //     }

  //     let formattedValue = "+7";
  //     if (value.length > 0) {
  //       formattedValue += " (" + value.slice(0, 3);
  //     }
  //     if (value.length >= 3) {
  //       formattedValue += ") " + value.slice(3, 6);
  //     }
  //     if (value.length >= 6) {
  //       formattedValue += "-" + value.slice(6, 8);
  //     }
  //     if (value.length >= 8) {
  //       formattedValue += "-" + value.slice(8, 10);
  //     }

  //     e.target.value = formattedValue;
  //   });
  // }

  // === Проверка совпадения паролей при вводе ===
  passConfirm.addEventListener("input", () => {
    if (passConfirm.value && passInput.value !== passConfirm.value) {
      passConfirm.setCustomValidity("Пароли не совпадают");
    } else {
      passConfirm.setCustomValidity("");
    }
  });

  passInput.addEventListener("input", () => {
    if (passConfirm.value && passInput.value !== passConfirm.value) {
      passConfirm.setCustomValidity("Пароли не совпадают");
      passConfirm.reportValidity();
    } else {
      passConfirm.setCustomValidity("");
    }
  });

  // === Отправка формы ===
  form.addEventListener("submit", (e) => {
    // Проверка совпадения паролей
    if (passInput.value !== passConfirm.value) {
      e.preventDefault();
      passConfirm.focus();
      passConfirm.setCustomValidity("Пароли не совпадают");
      passConfirm.reportValidity();
      return;
    }

    // Проверка длины пароля
    if (passInput.value.length < 8) {
      e.preventDefault();
      passInput.focus();
      passInput.setCustomValidity("Пароль должен содержать минимум 8 символов");
      passInput.reportValidity();
      return;
    }

    // Блокировка кнопки
    submitBtn.textContent = "Регистрация...";
    submitBtn.disabled = true;

    // Форма отправится стандартным способом на сервер
    // (благодаря отсутствию e.preventDefault() выше)

    // Если хочешь AJAX-отправку вместо стандартной,
    // раскомментируй код ниже и удали action="{% url ... %}" из HTML формы:

    /*
        e.preventDefault();
        
        const formData = new FormData(form);
        
        fetch(form.action || '/register/', {
            method: 'POST',
            body: formData,
            headers: {
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRFToken': formData.get('csrfmiddlewaretoken')
            }
        })
        .then(response => {
            if (response.ok) {
                return response.json().then(data => ({
                    ok: response.ok,
                    json: data,
                    status: response.status,
                    headers: response.headers
                }));
            } else {
                return response.json().then(data => Promise.reject({
                    ok: response.ok,
                    json: data,
                    status: response.status
                }));
            }
        })
        .then(({ ok, json }) => {
            if (ok && json.success) {
                alert('✅ Аккаунт успешно создан!\nДобро пожаловать в Dragon Arena.');
                window.location.href = json.redirect_url || '/';
            } else {
                // Показываем ошибки
                const errors = json.errors || json.message || 'Ошибка регистрации';
                alert('❌ Ошибка: ' + JSON.stringify(errors));
                submitBtn.disabled = false;
                submitBtn.textContent = 'Создать аккаунт';
            }
        })
        .catch(error => {
            console.error('Ошибка:', error);
            let errorMsg = 'Произошла ошибка при регистрации';
            
            if (error.json) {
                if (error.json.errors) {
                    errorMsg = Object.values(error.json.errors).flat().join('\n');
                } else if (error.json.message) {
                    errorMsg = error.json.message;
                }
            }
            
            alert('❌ ' + errorMsg);
            submitBtn.disabled = false;
            submitBtn.textContent = 'Создать аккаунт';
        });
        */
  });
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