/* Ashwini A — Portfolio interactions */

(() => {
  "use strict";

  const body = document.body;
  const menuToggle = document.getElementById("menu-toggle");
  const menuOverlay = document.getElementById("menu-overlay");
  const modal = document.getElementById("project-modal");
  const modalContent = document.getElementById("modal-content");
  const modalKicker = document.getElementById("modal-kicker");
  const modalNext = document.getElementById("modal-next");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const toast = document.getElementById("toast");

  let toastTimer = null;
  let lastFocused = null;
  let currentProjectKey = null;

  const projects = JSON.parse(document.getElementById("project-data").textContent);
  const projectKeys = Object.keys(projects);

  const escapeHtml = (value) =>
    String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[char]);

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
  }

  /* ---------- Menu overlay ---------- */

  function setMenu(open) {
    menuOverlay.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuOverlay.setAttribute("aria-hidden", String(!open));
    body.classList.toggle("no-scroll", open);
    if (open) {
      lastFocused = document.activeElement;
      menuOverlay.querySelector("a")?.focus();
    } else if (lastFocused) {
      lastFocused.focus();
    }
  }

  menuToggle?.addEventListener("click", () => {
    setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
  });

  menuOverlay?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  /* ---------- Scroll reveal ---------- */

  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Active nav link ---------- */

  const navLinks = document.querySelectorAll(".nav__links a");
  const sections = document.querySelectorAll("main section[id]");
  if ("IntersectionObserver" in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ---------- Project case-study modal ---------- */

  function renderProject(key) {
    const project = projects[key];
    if (!project) return;
    currentProjectKey = key;
    modalKicker.textContent = project.kicker;

    const tags = (project.tech || [])
      .map((tag) => `<span class="modal__tag">${escapeHtml(tag)}</span>`)
      .join("");

    const details = (project.details || [])
      .map(
        (item) =>
          `<section class="modal__details"><h3>${escapeHtml(item.label)}</h3><p>${escapeHtml(item.text)}</p></section>`
      )
      .join("");

    const features = project.features
      ? `<section class="modal__details"><h3>FEATURES</h3><p>${escapeHtml(project.features)}</p></section>`
      : "";

    const gallery = (project.images || [])
      .map(
        (image, index) => `
          <button class="gallery-item" type="button" data-lightbox-index="${index}"
                  aria-label="Enlarge: ${escapeHtml(image.caption)}">
            <img src="${escapeHtml(image.src)}" alt="${escapeHtml(image.alt)}" loading="lazy" />
            <span>${escapeHtml(image.caption)}</span>
          </button>`
      )
      .join("");

    modalContent.innerHTML = `
      <h2 class="modal__title" id="modal-title">${escapeHtml(project.title)}</h2>
      <p class="modal__summary">${escapeHtml(project.summary)}</p>
      ${tags ? `<div class="modal__tags">${tags}</div>` : ""}
      ${details}
      ${features}
      ${
        gallery
          ? `<p class="modal__gallery-head">${escapeHtml(project.galleryTitle || "SCREENSHOTS")}</p>
             <div class="modal__gallery">${gallery}</div>
             <p class="modal__hint">Click any screenshot to view it larger.</p>`
          : ""
      }
    `;

    modalContent.querySelectorAll("[data-lightbox-index]").forEach((button) => {
      button.addEventListener("click", () => {
        const image = project.images[Number(button.dataset.lightboxIndex)];
        openLightbox(image);
      });
    });

    const index = projectKeys.indexOf(key);
    const nextKey = projectKeys[(index + 1) % projectKeys.length];
    modalNext.dataset.next = nextKey;
    modalNext.textContent = `NEXT PROJECT → ${projects[nextKey].title.toUpperCase()}`;
    modal.querySelector(".modal__sheet").scrollTop = 0;
  }

  function openModal(key) {
    lastFocused = document.activeElement;
    renderProject(key);
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    body.classList.add("no-scroll");
    modal.querySelector(".modal__close")?.focus();
  }

  function closeModal() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    body.classList.remove("no-scroll");
    currentProjectKey = null;
    if (lastFocused) lastFocused.focus();
  }

  document.querySelectorAll("[data-project]").forEach((card) => {
    card.addEventListener("click", () => openModal(card.dataset.project));
  });

  document.querySelectorAll("[data-open-project]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      openModal(link.dataset.openProject);
    });
  });

  /* ---------- Hero photo scroll parallax ---------- */

  const heroPhoto = document.querySelector(".hero__feature img");
  if (heroPhoto && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let ticking = false;
    const updateParallax = () => {
      const offset = Math.min(135, Math.max(0, window.scrollY * 0.16));
      heroPhoto.style.transform = `translateY(${offset.toFixed(1)}px)`;
      ticking = false;
    };
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateParallax);
        }
      },
      { passive: true }
    );
    updateParallax();
  }

  modal.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeModal);
  });

  modalNext?.addEventListener("click", () => {
    if (modalNext.dataset.next) renderProject(modalNext.dataset.next);
  });

  /* ---------- Lightbox ---------- */

  function openLightbox(image) {
    if (!image) return;
    lightboxImg.src = image.src;
    lightboxImg.alt = image.alt;
    lightboxCaption.textContent = image.caption;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    lightbox.querySelector(".lightbox__close")?.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    lightboxImg.removeAttribute("src");
    if (currentProjectKey) {
      modal.querySelector(".modal__close")?.focus();
    }
  }

  lightbox.querySelectorAll("[data-close-lightbox]").forEach((el) => {
    el.addEventListener("click", closeLightbox);
  });

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  /* ---------- Copy email & keyboard ---------- */

  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const text = button.dataset.copy;
      try {
        await navigator.clipboard.writeText(text);
        showToast("Email copied to clipboard");
      } catch {
        showToast(text);
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (lightbox.classList.contains("is-open")) closeLightbox();
      else if (modal.classList.contains("is-open")) closeModal();
      else if (menuOverlay.classList.contains("is-open")) setMenu(false);
    }
  });
})();
