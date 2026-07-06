/**
 * ==========================================================================
 * BLUE SLATE REALTY - FRONTEND APPLICATION SCRIPT
 * ==========================================================================
 */

document.addEventListener("DOMContentLoaded", () => {
  // ----- APP STATE -----
  const appState = {
    isMenuOpen: false,
    scrollPosition: 0
  };

  // ----- DOM REFERENCES -----
  const DOM = {
    preloader: document.getElementById("preloader"),
    body: document.body,
    mouseGlow: document.getElementById("mouseGlow"),
    header: document.getElementById("stickyHeader"),
    hamburger: document.getElementById("hamburgerMenu"),
    navMenu: document.getElementById("mainNav"),
    backToTopBtn: document.getElementById("backToTopButton"),
    mobileCloseBtn: document.getElementById("mobileCloseBtn")
  };

  /* ==========================================================================
     MOUSE GLOW TRACKER
     ========================================================================== */
  function initMouseGlow() {
    if (!DOM.mouseGlow) return;
    window.addEventListener("mousemove", (e) => {
      requestAnimationFrame(() => {
        DOM.mouseGlow.style.left = `${e.clientX}px`;
        DOM.mouseGlow.style.top = `${e.clientY}px`;
      });
    });
  }

  /* ==========================================================================
     MOBILE NAVIGATION (open/close + outside click)
     ========================================================================== */
  function toggleMobileMenu(forceState) {
    const open = typeof forceState === "boolean" ? forceState : !appState.isMenuOpen;
    appState.isMenuOpen = open;

    if (open) {
      DOM.hamburger?.classList.add("open-active");
      DOM.navMenu?.classList.add("mobile-menu-active");
      DOM.body.classList.add("menu-locked");
    } else {
      DOM.hamburger?.classList.remove("open-active");
      DOM.navMenu?.classList.remove("mobile-menu-active");
      DOM.body.classList.remove("menu-locked");
    }
  }

  // Hamburger button
  DOM.hamburger?.addEventListener("click", () => toggleMobileMenu());

  // Close button inside the mobile menu
  DOM.mobileCloseBtn?.addEventListener("click", () => toggleMobileMenu(false));

  // Close when clicking outside the menu or hamburger
  document.addEventListener("click", (e) => {
    if (!appState.isMenuOpen) return;
    const clickedInsideNav = DOM.navMenu?.contains(e.target);
    const clickedOnHamburger = DOM.hamburger?.contains(e.target);
    const clickedOnClose = DOM.mobileCloseBtn?.contains(e.target);
    if (!clickedInsideNav && !clickedOnHamburger && !clickedOnClose) {
      toggleMobileMenu(false);
    }
  });

  /* ==========================================================================
     STICKY HEADER + BACK TO TOP
     ========================================================================== */
  function handleScroll() {
    const y = window.scrollY;

    // Sticky header
    if (y > 50) {
      DOM.header?.classList.add("scrolled");
    } else {
      DOM.header?.classList.remove("scrolled");
    }

    // Back‑to‑top button
    if (y > 600) {
      DOM.backToTopBtn?.classList.add("visible-state");
    } else {
      DOM.backToTopBtn?.classList.remove("visible-state");
    }

    appState.scrollPosition = y;
  }

  window.addEventListener("scroll", handleScroll);

  DOM.backToTopBtn?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ==========================================================================
     SCROLL REVEAL ANIMATIONS
     ========================================================================== */
  function initScrollReveal() {
    const targets = document.querySelectorAll(".scroll-reveal-element");
    if (!targets.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed-active");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

    targets.forEach((el) => observer.observe(el));
  }

  /* ==========================================================================
     COUNTER ANIMATION (hero stats)
     ========================================================================== */
  function initCounters() {
    const counters = document.querySelectorAll(".stat-count-value");
    if (!counters.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.getAttribute("data-target-limit"), 10) || 100;
          let current = 0;
          const duration = 2000;
          const stepTime = 20;
          const increment = target / (duration / stepTime);

          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              el.textContent = el.getAttribute("data-target-limit");
              clearInterval(timer);
            } else {
              el.textContent = `${Math.floor(current)}+`;
            }
          }, stepTime);

          observer.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach((el) => observer.observe(el));
  }

  /* ==========================================================================
     TESTIMONIAL CAROUSEL
     ========================================================================== */
  function initTestimonialCarousel() {
    const rail = document.querySelector(".carousel-viewport-rail");
    const slides = document.querySelectorAll(".testimonial-slide-node");
    const prevBtn = document.getElementById("carouselPrev");
    const nextBtn = document.getElementById("carouselNext");

    if (!rail || !slides.length) return;

    let index = 0;
    const total = slides.length;
    let autoTimer;

    function goToSlide(i) {
      index = (i + total) % total;
      rail.style.transform = `translateX(-${index * 100}%)`;
    }

    function nextSlide() {
      goToSlide(index + 1);
    }

    function prevSlide() {
      goToSlide(index - 1);
    }

    function restartAuto() {
      clearInterval(autoTimer);
      autoTimer = setInterval(nextSlide, 6000);
    }

    nextBtn?.addEventListener("click", () => {
      nextSlide();
      restartAuto();
    });

    prevBtn?.addEventListener("click", () => {
      prevSlide();
      restartAuto();
    });

    restartAuto();
  }

  /* ==========================================================================
     BLOG FILTERING SYSTEM
     ========================================================================== */
  function initBlogFilters() {
    const searchField = document.getElementById("blogSearchField");
    const filterPills = document.querySelectorAll(".btn-filter-pill");
    const cards = document.querySelectorAll(".blog-card-item-node");

    if (!cards.length) return;

    let activeFilter = "all";
    let searchQuery = "";

    function filterCards() {
      cards.forEach((card) => {
        const category = card.getAttribute("data-category") || "";
        const title = card.querySelector(".card-title-text")?.textContent.toLowerCase() || "";

        const catMatch = activeFilter === "all" || category === activeFilter;
        const searchMatch = title.includes(searchQuery);

        card.style.display = catMatch && searchMatch ? "block" : "none";
      });
    }

    filterPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        filterPills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        activeFilter = pill.getAttribute("data-filter") || "all";
        filterCards();
      });
    });

    searchField?.addEventListener("input", (e) => {
      searchQuery = e.target.value.toLowerCase().trim();
      filterCards();
    });
  }

  /* ==========================================================================
     PRELOADER
     ========================================================================== */
  function hidePreloader() {
    if (!DOM.preloader) return;
    DOM.preloader.style.opacity = "0";
    DOM.preloader.style.visibility = "hidden";
    DOM.body.classList.remove("loading");
  }

  /* ==========================================================================
     INITIALISE EVERYTHING
     ========================================================================== */
  function boot() {
    initMouseGlow();
    initScrollReveal();
    initCounters();
    initTestimonialCarousel();
    initBlogFilters();

    // Remove preloader after a short delay
    setTimeout(hidePreloader, 2000);
  }

  boot();
});