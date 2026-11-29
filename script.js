/* ============================================================
   Aurora — interactions
   ============================================================ */

(function () {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Theme ---------- */

  const themeToggle = document.getElementById("themeToggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function syncThemeMeta() {
    if (!themeMeta) return;
    themeMeta.setAttribute(
      "content",
      root.dataset.theme === "light" ? "#f6f6fb" : "#07070c"
    );
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    try {
      localStorage.setItem("aurora-theme", theme);
    } catch (e) {
      /* storage may be unavailable */
    }
    syncThemeMeta();
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      applyTheme(root.dataset.theme === "light" ? "dark" : "light");
    });
  }

  syncThemeMeta();

  /* ---------- Sticky navigation ---------- */

  const nav = document.getElementById("nav");

  function updateNav() {
    if (!nav) return;
    nav.classList.toggle("scrolled", window.scrollY > 12);
  }

  updateNav();
  window.addEventListener("scroll", updateNav, { passive: true });

  /* ---------- Mobile menu ---------- */

  const burger = document.getElementById("burger");
  const mobileMenu = document.getElementById("mobileMenu");

  function setMenu(open) {
    if (!burger || !mobileMenu) return;
    mobileMenu.classList.toggle("open", open);
    burger.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  }

  if (burger && mobileMenu) {
    burger.addEventListener("click", function () {
      setMenu(!mobileMenu.classList.contains("open"));
    });

    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setMenu(false);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) setMenu(false);
    });
  }

  /* ---------- Scroll reveal ---------- */

  const revealItems = document.querySelectorAll("[data-reveal]");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  /* ---------- Animated statistics ---------- */

  const statNumbers = document.querySelectorAll(".stat__num");

  function formatNumber(value, decimals) {
    return value.toLocaleString("ru-RU", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  function animateStat(el) {
    const target = parseFloat(el.dataset.count || "0");
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";
    const duration = 1500;
    const start = performance.now();

    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatNumber(target * eased, decimals) + suffix;
      if (progress < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  if (statNumbers.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      /* Leave the final values already present in the markup. */
    } else {
      statNumbers.forEach(function (el) {
        const decimals = parseInt(el.dataset.decimals || "0", 10);
        el.textContent = formatNumber(0, decimals) + (el.dataset.suffix || "");
      });

      const statObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            animateStat(entry.target);
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.5 }
      );

      statNumbers.forEach(function (el) {
        statObserver.observe(el);
      });
    }
  }

  /* ---------- Sign-up form ---------- */

  const form = document.getElementById("ctaForm");
  const emailInput = document.getElementById("email");
  const formMessage = document.getElementById("formMessage");

  if (form && emailInput && formMessage) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      const value = emailInput.value.trim();
      const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

      if (!isValid) {
        formMessage.textContent = "Пожалуйста, введите корректный email.";
        formMessage.className = "cta__message is-error";
        emailInput.focus();
        return;
      }

      formMessage.textContent = "Готово! Проверьте почту — мы отправили приглашение.";
      formMessage.className = "cta__message is-success";
      form.reset();
    });
  }

  /* ---------- Footer year ---------- */

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
