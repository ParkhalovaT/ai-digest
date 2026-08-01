// Дайджест·AI — интерактив
// Слушаем событие DOMContentLoaded, чтобы код запустился после загрузки страницы
document.addEventListener("DOMContentLoaded", () => {

  // ---------- 1. Шапка меняется при прокрутке ----------
  const nav = document.querySelector(".nav");

  window.addEventListener("scroll", () => {
    // Если прокрутили вниз больше 30px — добавляем белый фон шапке
    if (window.scrollY > 30) {
      nav.classList.add("scrolled");
    } else {
      nav.classList.remove("scrolled");
    }
  });

  // ---------- 2. Мобильное меню (бургер) ----------
  const burger = document.getElementById("burger");
  const navLinks = document.getElementById("navLinks");

  burger.addEventListener("click", () => {
    // Переключаем классы «open» — CSS сам анимирует меню
    burger.classList.toggle("open");
    navLinks.classList.toggle("open");
  });

  // Закрываем меню при клике на ссылку внутри него
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      burger.classList.remove("open");
      navLinks.classList.remove("open");
    });
  });

  // ---------- 3. Появление элементов при прокрутке ----------
  // IntersectionObserver следит, когда элемент виден на экране
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target); // показываем один раз
        }
      });
    },
    { threshold: 0.15 }
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

  // ---------- 4. Счётчики статистики ----------
  const counters = document.querySelectorAll(".stat-num");

  function animateCounter(el) {
    const target = Number(el.dataset.count);
    const duration = 1200; // 1.2 секунды
    const start = performance.now();

    function update(now) {
      const progress = Math.min((now - start) / duration, 1);
      // easing: плавное замедление к концу
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased);
      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((el) => counterObserver.observe(el));

  // ---------- 5. Фильтр карточек по уровню ----------
  const chips = document.querySelectorAll(".chip");
  const cards = document.querySelectorAll(".card");

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      // Подсвечиваем нажатую кнопку
      chips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");

      const filter = chip.dataset.filter;

      cards.forEach((card) => {
        const level = card.dataset.level;
        // Показываем карточку, если фильтр «Все» или уровень совпадает
        const show = filter === "all" || level === filter;
        card.style.display = show ? "" : "none";
        // Перезапускаем анимацию появления
        card.classList.remove("visible");
        if (show) {
          requestAnimationFrame(() => card.classList.add("visible"));
        }
      });
    });
  });

  // ---------- 6. Модальное окно с материалом ----------
  const modal = document.getElementById("modal");
  const modalClose = document.getElementById("modalClose");
  const modalEmoji = document.getElementById("modalEmoji");
  const modalTag = document.getElementById("modalTag");
  const modalTitle = document.getElementById("modalTitle");
  const modalContent = document.getElementById("modalContent");
  const modalMeta = document.getElementById("modalMeta");
  const modalCta = document.getElementById("modalCta");

  function openModal(id) {
    // Ищем материал по id в данных, которые пришли из Python
    const item = MATERIALS.find((m) => m.id === id);
    if (!item) return;

    modalEmoji.textContent = item.emoji;
    modalTag.textContent = item.tag;
    modalTag.style.color = item.c1;
    modalTitle.textContent = item.title;
    // Содержимое: каждая строка становится отдельным абзацем
    modalContent.innerHTML = item.content
      .split("\n")
      .map((line) => (line.trim() ? `<p>${line}</p>` : ""))
      .join("");
    modalMeta.innerHTML = `
      <span class="meta-item">${item.level}</span>
      <span class="meta-item">⏱ ${item.time}</span>
      <span class="meta-item">${item.lessons} уроков</span>
    `;
    modalCta.href = "#cta";

    modal.classList.add("open");
    document.body.style.overflow = "hidden"; // блокируем прокрутку фона
  }

  // Обрабатываем клик по каждой кнопке «Открыть материал»
  document.querySelectorAll("[data-open]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(Number(btn.dataset.open)));
  });

  function closeModal() {
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }

  modalClose.addEventListener("click", closeModal);

  // Клик по тёмному фону — закрыть окно
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  // Клавиша Esc — закрыть окно
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
});
