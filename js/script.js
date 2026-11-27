"use strict";

// Theme choice is shared by all pages and kept between visits.
const themeButtons = document.querySelectorAll(".theme-toggle");
const themeStorageKey = "afaq-theme";
const setTheme = (dark) => {
  document.body.classList.toggle("dark-theme", dark);
  themeButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(dark));
    button.setAttribute("aria-label", dark ? "التبديل إلى الوضع الفاتح" : "التبديل إلى الوضع الداكن");
    const icon = button.querySelector(".theme-icon");
    const label = button.querySelector(".theme-label");
    if (icon) icon.textContent = dark ? "☀" : "☾";
    if (label) label.textContent = dark ? "الوضع الفاتح" : "الوضع الداكن";
  });
};

let savedTheme = null;
try { savedTheme = localStorage.getItem(themeStorageKey); } catch (_) { /* Storage can be disabled by the browser. */ }
setTheme(savedTheme === "dark");
themeButtons.forEach((button) => button.addEventListener("click", () => {
  const dark = !document.body.classList.contains("dark-theme");
  setTheme(dark);
  try { localStorage.setItem(themeStorageKey, dark ? "dark" : "light"); } catch (_) { /* The toggle still works for this page. */ }
}));

// Accessible mobile navigation: supports tap, Escape, and automatic close after navigation.
const menuButton = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

if (menuButton && mainNav) {
  const closeMenu = () => {
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "فتح القائمة");
    mainNav.classList.remove("open");
  };

  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "فتح القائمة" : "إغلاق القائمة");
    mainNav.classList.toggle("open", !isOpen);
  });

  mainNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
}

// Accessible three-image hero slider with autoplay, arrows, and direct slide buttons.
const slider = document.querySelector("[data-slider]");
if (slider) {
  const slides = [...slider.querySelectorAll(".hero-slide")];
  const dots = [...slider.querySelectorAll(".slider-dot")];
  const count = slider.querySelector(".slide-count");
  const caption = slider.querySelector(".slide-caption");
  let activeIndex = 0;
  let timer;
  const showSlide = (index) => {
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === activeIndex;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });
    dots.forEach((dot, i) => {
      const active = i === activeIndex;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-pressed", String(active));
    });
    if (count) count.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    if (caption) caption.textContent = slides[activeIndex].dataset.caption;
  };
  const startAutoplay = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.clearInterval(timer);
    timer = window.setInterval(() => showSlide(activeIndex + 1), 5000);
  };
  slider.querySelector(".slider-prev")?.addEventListener("click", () => { showSlide(activeIndex - 1); startAutoplay(); });
  slider.querySelector(".slider-next")?.addEventListener("click", () => { showSlide(activeIndex + 1); startAutoplay(); });
  dots.forEach((dot, i) => dot.addEventListener("click", () => { showSlide(i); startAutoplay(); }));
  slider.addEventListener("mouseenter", () => window.clearInterval(timer));
  slider.addEventListener("mouseleave", startAutoplay);
  slider.addEventListener("focusin", () => window.clearInterval(timer));
  slider.addEventListener("focusout", (event) => { if (!slider.contains(event.relatedTarget)) startAutoplay(); });
  showSlide(0);
  startAutoplay();
}

// Client-side form validation with a clear success state (no server is required).
const contactForm = document.querySelector("#contact-form");
if (contactForm) {
  const status = contactForm.querySelector(".form-status");
  const fields = [...contactForm.querySelectorAll("input[required], select[required], textarea[required]")];

  const messageFor = (field) => {
    if (!field.value.trim()) return "هذا الحقل مطلوب.";
    if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())) return "أدخل بريدًا إلكترونيًا صحيحًا.";
    if (field.minLength > 0 && field.value.trim().length < field.minLength) return `اكتب ${field.minLength} أحرف على الأقل.`;
    return "";
  };

  const validate = (field) => {
    const error = messageFor(field);
    field.classList.toggle("invalid", Boolean(error));
    field.setAttribute("aria-invalid", String(Boolean(error)));
    const errorElement = field.parentElement.querySelector(".field-error");
    if (errorElement) errorElement.textContent = error;
    return !error;
  };

  fields.forEach((field) => {
    field.addEventListener("blur", () => validate(field));
    field.addEventListener("input", () => {
      if (field.classList.contains("invalid")) validate(field);
      status.textContent = "";
      status.classList.remove("error");
    });
    field.addEventListener("change", () => validate(field));
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const allValid = fields.map(validate).every(Boolean);
    if (!allValid) {
      status.textContent = "راجع الحقول المعلّمة، ثم أعد إرسال النموذج.";
      status.classList.add("error");
      contactForm.querySelector(".invalid")?.focus();
      return;
    }
    const studentName = contactForm.elements.name.value.trim().split(/\s+/)[0];
    status.textContent = `شكرًا ${studentName}، تم التحقق من بياناتك بنجاح. هذا نموذج تجريبي ولا يرسل البيانات فعليًا.`;
    status.classList.remove("error");
    contactForm.reset();
    fields.forEach((field) => {
      field.classList.remove("invalid");
      field.removeAttribute("aria-invalid");
      const errorElement = field.parentElement.querySelector(".field-error");
      if (errorElement) errorElement.textContent = "";
    });
  });
}
