document.addEventListener("header-loaded", () => {
  initNavigation();
});

document.addEventListener("footer-loaded", () => {
  initBackToTop();
});

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initBackToTop();
});

let headerScrollBound = false;

function initNavigation() {
  const header = document.querySelector("header");
  const burger = document.querySelector(".burger");
  const navMenu = document.querySelector(".nav-menu");
  const navLinks = document.querySelectorAll(".nav-link");

  // 1. Mobile Menu Toggle (guarded against duplicate binding)
  if (burger && navMenu && !burger.dataset.navBound) {
    burger.dataset.navBound = "true";
    burger.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      burger.classList.toggle("open");
      burger.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    // Close menu when clicking a link
    navLinks.forEach(link => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        burger.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Active Link Highlighting
  // Normalizes a URL path to handle index.html, subfolders, and trailing slashes
  const normalizePath = (urlStr) => {
    try {
      const url = new URL(urlStr, window.location.href);
      return url.pathname
        .replace(/\/index\.html$/, '/') // treat index.html as root /
        .replace(/\/$/, '');            // strip trailing slash for consistent matching
    } catch (e) {
      return '';
    }
  };

  const currentPath = normalizePath(window.location.href);

  navLinks.forEach(link => {
    const linkPath = normalizePath(link.getAttribute("href"));
    if (linkPath === currentPath) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });

  // 3. Scroll Behavior (Opaque background + shadow on scroll)
  if (header) {
    const applyScrollState = () => {
      if (window.scrollY > 10) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    };
    applyScrollState();

    if (!headerScrollBound) {
      headerScrollBound = true;
      window.addEventListener("scroll", () => {
        const currentHeader = document.querySelector("header");
        if (!currentHeader) return;
        if (window.scrollY > 10) {
          currentHeader.classList.add("scrolled");
        } else {
          currentHeader.classList.remove("scrolled");
        }
      }, { passive: true });
    }
  }
}

// 4. Back-to-Top Button (wired once footer partial or fallback is ready)
let backToTopScrollBound = false;

function initBackToTop() {
  const backToTop = document.getElementById("back-to-top");
  if (!backToTop) return;

  if (!backToTop.dataset.bound) {
    backToTop.dataset.bound = "true";
    backToTop.addEventListener("click", () => {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    });
  }

  if (!backToTopScrollBound) {
    backToTopScrollBound = true;
    const toggleVisibility = () => {
      const btn = document.getElementById("back-to-top");
      if (!btn) return;
      if (window.scrollY > 300) {
        btn.classList.add("visible");
      } else {
        btn.classList.remove("visible");
      }
    };
    toggleVisibility();
    window.addEventListener("scroll", toggleVisibility, { passive: true });
  }
}
