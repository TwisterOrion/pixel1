/**
 * Dragon Arena — Profile Page Scripts
 * Переключение вкладок, копирование промокодов, настройки
 */

document.addEventListener("DOMContentLoaded", () => {
  // ===== TAB SWITCHING =====
  const navLinks = document.querySelectorAll(".profile-nav-link[data-tab]");
  const tabs = document.querySelectorAll(".profile-tab");

  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const targetTab = link.dataset.tab;

      // Update nav
      navLinks.forEach((l) => l.classList.remove("active"));
      link.classList.add("active");

      // Update tabs
      tabs.forEach((tab) => tab.classList.remove("active"));
      const targetElement = document.getElementById(`tab-${targetTab}`);
      if (targetElement) {
        targetElement.classList.add("active");
      }
    });
  });

  // ===== COPY COUPON CODE =====
  const copyBtns = document.querySelectorAll(".coupon-copy-btn");

  copyBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const code = btn.dataset.code;
      navigator.clipboard
        .writeText(code)
        .then(() => {
          // Visual feedback
          const originalHTML = btn.innerHTML;
          btn.innerHTML = `
                    <svg viewBox="0 0 24 24" fill="none" stroke="#22C55E" stroke-width="2" style="width:16px;height:16px">
                        <polyline points="20 6 9 17 4 12"/>
                    </svg>
                `;
          btn.style.borderColor = "rgba(34, 197, 94, 0.4)";
          btn.style.background = "rgba(34, 197, 94, 0.15)";

          setTimeout(() => {
            btn.innerHTML = originalHTML;
            btn.style.borderColor = "";
            btn.style.background = "";
          }, 2000);
        })
        .catch(() => {
          // Fallback for older browsers
          const input = document.createElement("input");
          input.value = code;
          document.body.appendChild(input);
          input.select();
          document.execCommand("copy");
          document.body.removeChild(input);
        });
    });
  });

  // ===== APPLY COUPON =====
  const applyBtn = document.getElementById("applyCouponBtn");
  const couponInput = document.querySelector(".coupon-input");

  if (applyBtn && couponInput) {
    applyBtn.addEventListener("click", () => {
      const code = couponInput.value.trim().toUpperCase();
      if (!code) {
        couponInput.focus();
        couponInput.style.borderColor = "rgba(239, 68, 68, 0.5)";
        setTimeout(() => {
          couponInput.style.borderColor = "";
        }, 2000);
        return;
      }

      // Simulate coupon validation
      applyBtn.textContent = "Проверка...";
      applyBtn.disabled = true;

      setTimeout(() => {
        // Demo: pretend some codes work
        if (code === "WELCOME100") {
          alert(
            "✅ Промокод WELCOME100 активирован! Скидка 100 ₽ добавлена к следующему бронированию.",
          );
          couponInput.value = "";
        } else {
          alert("❌ Промокод не найден или истёк срок действия.");
        }
        applyBtn.textContent = "Применить";
        applyBtn.disabled = false;
      }, 1000);
    });
  }

  // // ===== PROFILE FORM =====
  // const profileForm = document.getElementById("profileForm");
  // if (profileForm) {
  //   profileForm.addEventListener("submit", (e) => {
  //     e.preventDefault();
  //     alert("✅ Данные профиля успешно сохранены!");
  //   });
  // }

  // console.log("👤 Profile page scripts loaded");
});
