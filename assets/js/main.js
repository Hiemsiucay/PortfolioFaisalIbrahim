/* ============================================================
   Faisal Ibrahim — Portfolio interactions (minimal build)
   ============================================================ */

(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const root = document.documentElement;
  root.classList.add("js");

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasObserver = "IntersectionObserver" in window;

  /* ---------- Tema (aman jika localStorage diblokir preview) ---------- */
  const storage = {
    get(key) {
      try { return localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
      try { localStorage.setItem(key, value); } catch { /* diabaikan */ }
    }
  };

  const themeBtn = $("#theme-btn");
  const syncThemeButton = () => {
    if (!themeBtn) return;
    const isDark = root.dataset.theme === "dark";
    themeBtn.setAttribute("aria-pressed", String(isDark));
    themeBtn.setAttribute("aria-label", isDark ? "Ganti ke tema terang" : "Ganti ke tema gelap");
  };

  const savedTheme = storage.get("fi-theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    root.dataset.theme = savedTheme;
  } else if (matchMedia("(prefers-color-scheme: dark)").matches) {
    root.dataset.theme = "dark";
  }
  syncThemeButton();

  themeBtn?.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    storage.set("fi-theme", next);
    syncThemeButton();
  });

  /* ---------- Menu mobile ---------- */
  const menuBtn = $("#menu-btn");
  const navLinks = $("#nav-links");

  menuBtn?.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "✕" : "☰";
  });

  $$("a", navLinks || document).forEach(link => link.addEventListener("click", () => {
    navLinks?.classList.remove("open");
    menuBtn?.setAttribute("aria-expanded", "false");
    if (menuBtn) menuBtn.textContent = "☰";
  }));

  /* ---------- Reveal + stagger ---------- */
  const revealObserver = hasObserver
    ? new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px" })
    : null;

  $$(".reveal").forEach(el => {
    if (revealObserver) revealObserver.observe(el);
    else el.classList.add("visible");
  });

  /* Anak-anak galeri/list muncul berurutan — memberi ritme tanpa animasi berat */
  [".tile", ".timeline-item", ".tool", ".contact-list a", ".stats > div"].forEach(selector => {
    $$(selector).forEach(el => {
      const siblings = [...el.parentElement.children].filter(child => child.matches(selector));
      el.style.setProperty("--i", String(Math.max(0, siblings.indexOf(el))));
      el.classList.add("stagger");
      if (revealObserver) revealObserver.observe(el);
      else el.classList.add("visible");
    });
  });

  /* ---------- Counter dengan easing ---------- */
  const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

  const animateCounter = el => {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || "";

    if (reducedMotion || target <= 0) {
      el.textContent = target + suffix;
      return;
    }

    const duration = 900;
    let start = null;
    const tick = timestamp => {
      if (start === null) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      el.textContent = Math.round(target * easeOutCubic(progress)) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target + suffix;
    };
    requestAnimationFrame(tick);
  };

  if (hasObserver) {
    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    $$("[data-count]").forEach(el => counterObserver.observe(el));
  } else {
    $$("[data-count]").forEach(animateCounter);
  }

  /* ---------- Nav aktif mengikuti bagian yang dibaca ---------- */
  const links = $$("a[href^='#']", navLinks || document);

  if (hasObserver) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        links.forEach(link => {
          const active = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("active", active);
          if (active) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id]").forEach(section => sectionObserver.observe(section));
  }

  /* ---------- Colorway scarf ---------- */
  $$(".scarf").forEach(scarf => {
    const images = $$(".frame img", scarf);
    const buttons = $$(".swatches button", scarf);

    const setActive = index => {
      images.forEach((img, i) => img.classList.toggle("active", i === index));
      buttons.forEach((btn, i) => {
        const active = i === index;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
    };

    buttons.forEach(button => {
      button.addEventListener("click", () => setActive(Number(button.dataset.index)));
    });
    setActive(Math.max(0, buttons.findIndex(btn => btn.classList.contains("active"))));
  });

  /* ---------- Lightbox ---------- */
  const lightbox = $("#lightbox");
  const lbImg = $("#lb-img");
  const lbRepeat = $("#lb-repeat");
  const lbCaption = $("#lb-caption");
  const lbRepeatBtn = $("#lb-repeat-btn");
  const lbClose = $("#lb-close");
  let lastFocused = null;

  function closeLightbox() {
    lightbox?.classList.remove("open");
    if (lbRepeat) lbRepeat.style.display = "none";
    if (lbImg) lbImg.style.display = "block";
    if (lbRepeatBtn) lbRepeatBtn.hidden = true;
    lastFocused?.focus();
  }

  $$("[data-lb]").forEach(trigger => trigger.addEventListener("click", () => {
    const image = $(".frame img.active", trigger) || $("img", trigger);
    if (!image || !lightbox) return;

    lastFocused = document.activeElement;
    lbImg.src = image.src;
    lbImg.alt = image.alt || "";
    lbImg.style.display = "block";
    lbCaption.textContent = trigger.dataset.caption || image.alt || "";

    const hasRepeat = trigger.hasAttribute("data-repeat");
    lbRepeatBtn.hidden = !hasRepeat;
    lbRepeat.style.display = "none";
    lbRepeat.textContent = "";
    lbRepeatBtn.textContent = "Lihat repeat 2×2";
    if (hasRepeat) lbRepeat.style.backgroundImage = `url("${image.src}")`;

    lightbox.classList.add("open");
    lbClose?.focus();
  }));

  lbRepeatBtn?.addEventListener("click", () => {
    const showingRepeat = lbRepeat.style.display === "block";
    lbRepeat.style.display = showingRepeat ? "none" : "block";
    lbImg.style.display = showingRepeat ? "block" : "none";
    lbRepeatBtn.textContent = showingRepeat ? "Lihat repeat 2×2" : "Lihat satu panel";
  });

  lbClose?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", event => {
    if (event.target === lightbox) closeLightbox();
  });

  addEventListener("keydown", event => {
    const isOpen = lightbox?.classList.contains("open");
    if (event.key === "Escape" && isOpen) closeLightbox();

    /* Focus trap agar keyboard tidak keluar dari dialog */
    if (event.key === "Tab" && isOpen) {
      const items = $$("button", lightbox).filter(button => !button.hidden);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  /* ---------- Progress scroll + header state (rAF, passive) ---------- */
  const progress = $("#scroll-progress");
  const navbar = $(".navbar");
  let scrollQueued = false;

  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const ratio = max > 0 ? scrollY / max : 0;
    if (progress) progress.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio)).toFixed(4)})`;
    navbar?.classList.toggle("scrolled", scrollY > 12);
    scrollQueued = false;
  };

  addEventListener("scroll", () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(updateScroll);
  }, { passive: true });
  addEventListener("resize", updateScroll);
  updateScroll();

  /* ---------- Magnetic ringan pada tombol utama ---------- */
  if (finePointer && !reducedMotion) {
    $$(".magnetic").forEach(el => {
      el.addEventListener("pointermove", event => {
        const rect = el.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * 0.16;
        const y = (event.clientY - rect.top - rect.height / 2) * 0.22;
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* ---------- Form kontak → mailto (tanpa backend) ---------- */
  const form = $("#contact-form");
  form?.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(form);
    const subject = `Pesan portfolio dari ${data.get("n")}`;
    const body = `${data.get("m")}\n\nEmail: ${data.get("e")}`;
    const note = $("#form-note");
    const button = $("button[type='submit']", form);

    if (note) note.textContent = "Membuka aplikasi email…";
    if (button) button.disabled = true;

    setTimeout(() => {
      if (note) note.textContent = "Email tidak terbuka? Hubungi saya lewat WhatsApp di halaman ini.";
      if (button) button.disabled = false;
    }, 2500);

    location.href = `mailto:Himsiucay365@mail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
})();
