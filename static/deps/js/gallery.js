document.addEventListener("DOMContentLoaded", () => {
  const items = document.querySelectorAll(".gallery-item");
  const lightbox = document.getElementById("lightbox");

  // Элементы внутри лайтбокса
  const lbImage = document.getElementById("lightboxImage");
  const lbTag = document.getElementById("lightboxTag");
  const lbTitle = document.getElementById("lightboxTitle");
  const lbDesc = document.getElementById("lightboxDesc");
  const lbCounter = document.getElementById("lightboxCurrent");
  const lbTotal = document.getElementById("lightboxTotal");
  const lbClose = document.getElementById("lightboxClose");
  const lbPrev = document.getElementById("lightboxPrev");
  const lbNext = document.getElementById("lightboxNext");

  let currentIndex = 0;
  const totalItems = items.length;

  if (totalItems > 0) {
    lbTotal.textContent = totalItems;
  }

  // Функция открытия
  function openLightbox(index) {
    currentIndex = index;
    updateLightboxContent();
    lightbox.classList.add("active");
    document.body.style.overflow = "hidden"; // Блокируем скролл страницы
  }

  // Функция обновления данных
  function updateLightboxContent() {
    const currentItem = items[currentIndex];

    // Берем данные из data-атрибутов
    lbImage.src = currentItem.dataset.fullSrc;
    lbImage.alt = currentItem.querySelector("img").alt;
    lbTitle.textContent = currentItem.dataset.title;
    lbDesc.textContent = currentItem.dataset.desc;
    lbTag.textContent = currentItem.dataset.tag;
    lbCounter.textContent = currentIndex + 1;
  }

  // Функция закрытия
  function closeLightbox() {
    lightbox.classList.remove("active");
    document.body.style.overflow = "";
  }

  // Навигация
  function navigate(direction) {
    currentIndex += direction;
    if (currentIndex >= totalItems) currentIndex = 0;
    if (currentIndex < 0) currentIndex = totalItems - 1;
    updateLightboxContent();
  }

  // === Вешаем обработчики событий ===

  // 1. Клик по карточке
  items.forEach((item, index) => {
    item.addEventListener("click", () => openLightbox(index));
  });

  // 2. Кнопки лайтбокса
  lbClose.addEventListener("click", closeLightbox);
  document
    .querySelector(".lightbox-overlay")
    .addEventListener("click", closeLightbox);
  lbPrev.addEventListener("click", () => navigate(-1));
  lbNext.addEventListener("click", () => navigate(1));

  // 3. Клавиатура
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("active")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") navigate(-1);
    if (e.key === "ArrowRight") navigate(1);
  });
});
