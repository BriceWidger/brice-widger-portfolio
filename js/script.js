document.addEventListener("DOMContentLoaded", () => {
  const sections = document.querySelectorAll("section");
  const navLinks = document.querySelectorAll(".timeline ul li a");
  const progressBars = document.querySelectorAll(".progress-bar");
  const scrollIndicator = document.querySelector(".scroll-indicator");
  const currentYear = document.querySelector("#current-year");
  const timeline = document.querySelector(".timeline");
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const getScrollOffset = () => {
    if (!timeline) return 0;

    const timelineStyle = window.getComputedStyle(timeline);
    const isFixedLike =
      timelineStyle.position === "fixed" || timelineStyle.position === "sticky";

    return isFixedLike ? timeline.offsetHeight + 10 : 10;
  };

  const scrollToSection = (selector) => {
    const targetSection = document.querySelector(selector);
    if (!targetSection) return;

    const targetTop =
      targetSection.getBoundingClientRect().top +
      window.pageYOffset -
      getScrollOffset();

    window.scrollTo({
      top: targetTop,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  if (currentYear) {
    currentYear.textContent = String(new Date().getFullYear());
  }

  sections.forEach((section) => {
    if (section.id !== "introduction") section.classList.add("hidden");
  });

  const handleScroll = () => {
    let current = "";

    // If at the very top, set current to introduction
    if (window.scrollY === 0) {
      current = "introduction";
    } else {
      sections.forEach((section) => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;

        if (
          section.id !== "introduction" &&
          window.scrollY + window.innerHeight >= sectionTop + sectionHeight / 4
        ) {
          section.classList.add("visible");
        }

        if (window.scrollY >= sectionTop - 60) {
          current = section.getAttribute("id");
        }
      });
    }

    navLinks.forEach((link) => {
      link.classList.remove("active");
      if (link.getAttribute("href").includes(current)) {
        link.classList.add("active");
      }
    });

    progressBars.forEach((bar) => {
      if (bar.getBoundingClientRect().top < window.innerHeight - 50) {
        bar.style.width = bar.getAttribute("data-progress") + "%";
      }
    });

    // Fade out the scroll indicator as the user scrolls down
    if (scrollIndicator) {
      if (window.scrollY > 50) {
        scrollIndicator.classList.add("hidden");
      } else {
        scrollIndicator.classList.remove("hidden");
      }
    }
  };

  // Ensure scroll indicator is hidden when sections are fully visible
  const checkScrollIndicator = () => {
    const allVisible = Array.from(sections).every((section) =>
      section.classList.contains("visible")
    );
    if (allVisible && scrollIndicator) {
      scrollIndicator.classList.add("hidden");
    }
  };

  // Add functionality for back-to-top button
  const backToTopButton = document.createElement("button");
  backToTopButton.classList.add("back-to-top");
  backToTopButton.innerHTML = "↑";
  backToTopButton.setAttribute("aria-label", "Back to top");
  backToTopButton.setAttribute("title", "Back to top");
  document.body.appendChild(backToTopButton);

  window.addEventListener("scroll", () => {
    handleScroll();
    checkScrollIndicator();

    if (window.scrollY > 300) {
      backToTopButton.classList.add("visible");
    } else {
      backToTopButton.classList.remove("visible");
    }
  }, { passive: true });

  backToTopButton.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  });

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const targetSelector = this.getAttribute("href");
      if (!targetSelector || targetSelector === "#") return;

      e.preventDefault();
      scrollToSection(targetSelector);
    });
  });

  // Ensure nav link is active on initial page load
  handleScroll();
});
