// Attach directly to the real form so DevTools can inspect its submit listener.
// The observer handles replacement of the contact component without duplicate binds.
const initializeContactForms = () => {
  document.querySelectorAll('form.contact-form, form.dm-compose').forEach((contactForm) => {
    if (contactForm.dataset.contactSubmitBound === 'true') return;
    contactForm.dataset.contactSubmitBound = 'true';
    const feedback = contactForm.querySelector('.contact-feedback, .dm-feedback');
    const submitButton = contactForm.querySelector('button[type="submit"]');

    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!feedback || !submitButton || submitButton.disabled) return;

      const nameInput = contactForm.elements.namedItem('name');
      const emailInput = contactForm.elements.namedItem('email');
      const messageInput = contactForm.elements.namedItem('message');
      if (!nameInput || !emailInput || !messageInput) {
        feedback.textContent = 'The contact form is unavailable. Please refresh and try again.';
        return;
      }

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const message = messageInput.value.trim();
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!name || name.length > 100 || !validEmail || email.length > 254 || !message || message.length > 5000) {
        feedback.textContent = 'Enter your name, a valid email address and a message.';
        if (!name || name.length > 100) nameInput.focus();
        else if (!validEmail || email.length > 254) emailInput.focus();
        else messageInput.focus();
        return;
      }

      const sendIcon = submitButton.innerHTML;
      feedback.textContent = 'Sending…';
      contactForm.setAttribute('aria-busy', 'true');
      submitButton.disabled = true;
      submitButton.setAttribute('aria-label', 'Sending message');
      submitButton.textContent = '…';
      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            email,
            message,
            company: contactForm.elements.namedItem('company')?.value || '',
          }),
        });
        let result = {};
        try { result = await response.json(); } catch {}
        if (!response.ok || (result.ok !== true && result.success !== true)) {
          throw new Error(result.error || result.message || 'Message could not be sent. Please try again.');
        }
        contactForm.reset();
        feedback.textContent = 'Message sent successfully. Thanks for reaching out!';
      } catch (error) {
        feedback.textContent = error.message || 'Unable to send your message. Please try again.';
      } finally {
        submitButton.disabled = false;
        submitButton.setAttribute('aria-label', 'Send message');
        submitButton.innerHTML = sendIcon;
        contactForm.removeAttribute('aria-busy');
      }
    });

    contactForm.addEventListener('input', () => {
      if (feedback && submitButton && !submitButton.disabled && !feedback.textContent.startsWith('Message sent successfully')) {
        feedback.textContent = '';
      }
    });
  });
};

const startContactFormObserver = () => {
  initializeContactForms();
  if (document.body && !document.documentElement.dataset.contactFormObserverBound) {
    document.documentElement.dataset.contactFormObserverBound = 'true';
    new MutationObserver(initializeContactForms).observe(document.body, { childList: true, subtree: true });
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startContactFormObserver, { once: true });
} else {
  startContactFormObserver();
}

const tiltFrame = document.getElementById("tilt-frame");
const tiltArea = document.querySelector("[data-tilt-area]");
const heroJpegPortrait = document.querySelector(".hero-portrait--jpeg");
const navLinks = document.querySelectorAll(".nav-link");
const siteNav = document.querySelector(".site-nav");
const mobileMenuToggle = document.querySelector(".mobile-menu-toggle");
const heroSection = document.getElementById("home");
const scrollStory = document.querySelector(".scroll-story");
const scrollVisual = document.getElementById("scroll-visual");
const scrollCopy = document.getElementById("scroll-copy");
const scrollCopyHeading = scrollCopy?.querySelector("h2");
const aboutStory = document.querySelector(".about-story");
const aboutIntro = document.getElementById("about-intro");
const aboutLeft = document.getElementById("about-left");
const aboutSide = document.getElementById("about-side");
const cursorAura = document.getElementById("cursor-aura");
const revealItems = document.querySelectorAll(".reveal-on-scroll");
const processItems = document.querySelectorAll(".how-work__item");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (tiltArea && heroJpegPortrait && !prefersReducedMotion.matches) {
  tiltArea.addEventListener("mousemove", (event) => {
    const bounds = tiltArea.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 48;
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 36;
    heroJpegPortrait.style.setProperty("--portrait-x", `${x.toFixed(1)}px`);
    heroJpegPortrait.style.setProperty("--portrait-y", `${y.toFixed(1)}px`);
  });

  tiltArea.addEventListener("mouseleave", () => {
    heroJpegPortrait.style.setProperty("--portrait-x", "0px");
    heroJpegPortrait.style.setProperty("--portrait-y", "0px");
  });
}

const compactScreen = window.matchMedia("(max-width: 640px)");

const closeMobileMenu = ({ returnFocus = false } = {}) => {
  if (!siteNav || !mobileMenuToggle) return;
  siteNav.classList.remove('is-open');
  mobileMenuToggle.setAttribute('aria-expanded', 'false');
  mobileMenuToggle.setAttribute('aria-label', 'Open navigation menu');
  if (returnFocus) mobileMenuToggle.focus();
};

if (siteNav && mobileMenuToggle) {
  mobileMenuToggle.addEventListener('click', () => {
    const open = mobileMenuToggle.getAttribute('aria-expanded') !== 'true';
    siteNav.classList.toggle('is-open', open);
    mobileMenuToggle.setAttribute('aria-expanded', String(open));
    mobileMenuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  });
  document.addEventListener('pointerdown', (event) => {
    if (!siteNav.contains(event.target)) closeMobileMenu();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileMenuToggle.getAttribute('aria-expanded') === 'true') closeMobileMenu({ returnFocus: true });
  });
  window.matchMedia('(min-width: 641px)').addEventListener('change', () => closeMobileMenu());
}

processItems.forEach((item) => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;
    processItems.forEach((other) => {
      if (other !== item) other.open = false;
    });
  });
});


if (heroSection && !prefersReducedMotion.matches) {
  const updateHeroFade = () => {
    const rect = heroSection.getBoundingClientRect();
    const fadeDistance = Math.max(window.innerHeight * 0.42, 1);
    const fadeProgress = Math.min(Math.max((window.innerHeight - rect.bottom) / fadeDistance, 0), 1);
    heroSection.style.setProperty("--hero-fade", (1 - fadeProgress).toFixed(3));
  };

  updateHeroFade();
  window.addEventListener("scroll", updateHeroFade, { passive: true });
  window.addEventListener("resize", updateHeroFade);
} else if (heroSection) {
  heroSection.style.setProperty("--hero-fade", "1");
}

if (scrollStory && !prefersReducedMotion.matches) {
  const updateScrollStoryFade = () => {
    const rect = scrollStory.getBoundingClientRect();
    const fadeDistance = Math.max(window.innerHeight * 0.2, 1);
    const fadeProgress = Math.min(Math.max((window.innerHeight - rect.top) / fadeDistance, 0), 1);
    scrollStory.style.setProperty("--story-fade", fadeProgress.toFixed(3));
  };

  updateScrollStoryFade();
  window.addEventListener("scroll", updateScrollStoryFade, { passive: true });
  window.addEventListener("resize", updateScrollStoryFade);
} else if (scrollStory) {
  scrollStory.style.setProperty("--story-fade", "1");
}

if (navLinks.length) {
  const linkedSections = [...navLinks]
    .map((link) => {
      const href = link.getAttribute("href");
      if (!href?.startsWith("#")) {
        return null;
      }

      const section = document.querySelector(href);
      if (!section) {
        return null;
      }

      return { link, section };
    })
    .filter(Boolean);

  const setActiveNavLink = (activeLink) => {
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link === activeLink);
    });
  };

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      setActiveNavLink(link);
      closeMobileMenu();
    });
  });

  const updateActiveNavOnScroll = () => {
    const offset = window.innerHeight * 0.28;
    let current = linkedSections[0];

    linkedSections.forEach((item) => {
      const rect = item.section.getBoundingClientRect();
      if (rect.top - offset <= 0) {
        current = item;
      }
    });

    if (current) {
      setActiveNavLink(current.link);
    }

    if (siteNav && heroSection) {
      const heroBottom = heroSection.getBoundingClientRect().bottom;
      siteNav.classList.toggle("is-hero", heroBottom > window.innerHeight * 0.28);
    }
  };

  updateActiveNavOnScroll();
  window.addEventListener("scroll", updateActiveNavOnScroll, { passive: true });
  window.addEventListener("resize", updateActiveNavOnScroll);
}

if (
  scrollStory &&
  scrollVisual &&
  scrollCopyHeading &&
  !prefersReducedMotion.matches
) {
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const mapRange = (value, inMin, inMax, outMin, outMax) => {
    const progress = clamp((value - inMin) / (inMax - inMin), 0, 1);
    return outMin + (outMax - outMin) * progress;
  };

  const updateScrollStory = () => {
    const rect = scrollStory.getBoundingClientRect();
    const scrollable = Math.max(scrollStory.offsetHeight - window.innerHeight, 1);
    const rawProgress = clamp((-rect.top) / scrollable, 0, 1);
    const isCompact = compactScreen.matches;

    let visualScale = 1;
    let visualTranslateY = 0;
    let visualOpacity = 1;
    let textOpacity = 1;

    if (rawProgress <= 0.25) {
      visualScale = 1;
      visualTranslateY = 0;
      visualOpacity = 1;
    } else if (rawProgress <= 0.5) {
      visualScale = mapRange(rawProgress, 0.25, 0.5, 1, isCompact ? 1.18 : 1.28);
      visualTranslateY = mapRange(rawProgress, 0.25, 0.5, 0, isCompact ? -14 : -22);
      visualOpacity = 1;
    } else if (rawProgress <= 0.75) {
      visualScale = mapRange(
        rawProgress,
        0.5,
        0.75,
        isCompact ? 1.18 : 1.28,
        isCompact ? 1.36 : 1.62
      );
      visualTranslateY = mapRange(rawProgress, 0.5, 0.75, isCompact ? -14 : -22, isCompact ? -52 : -92);
      visualOpacity = mapRange(rawProgress, 0.5, 0.75, 1, 0);
    } else {
      visualScale = isCompact ? 1.36 : 1.62;
      visualTranslateY = isCompact ? -52 : -92;
      visualOpacity = 0;
      textOpacity = mapRange(rawProgress, 0.75, 1, 1, 0);
    }

    if (window.matchMedia("(max-width: 767px)").matches) {
      visualScale = 1;
      visualTranslateY = 0;
    }

    scrollVisual.style.transform = `translateY(${visualTranslateY}px) scale(${visualScale})`;
    scrollVisual.style.opacity = visualOpacity.toFixed(3);
    scrollCopyHeading.style.opacity = textOpacity.toFixed(3);
  };

  updateScrollStory();
  window.addEventListener("scroll", updateScrollStory, { passive: true });
  window.addEventListener("resize", updateScrollStory);
} else if (scrollVisual && scrollCopyHeading) {
  scrollVisual.style.transform = "translateY(0) scale(1)";
  scrollVisual.style.opacity = "1";
  scrollCopyHeading.style.opacity = "1";
}

if (aboutStory && aboutIntro && aboutLeft && aboutSide && !prefersReducedMotion.matches) {
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const toolkit = aboutSide.querySelector(".about-toolkit");
  const toolkitTools = aboutSide.querySelectorAll(".about-toolkit__tool");
  const mapRange = (value, inMin, inMax, outMin, outMax) => {
    const progress = clamp((value - inMin) / (inMax - inMin), 0, 1);
    return outMin + (outMax - outMin) * progress;
  };

  const updateAboutStory = () => {
    const rect = aboutStory.getBoundingClientRect();
    const scrollable = Math.max(aboutStory.offsetHeight - window.innerHeight, 1);
    const progress = clamp((-rect.top) / scrollable, 0, 1);
    const ease = (value) => value * value * (3 - 2 * value);
    const introExit = ease(mapRange(progress, 0.02, 0.4, 0, 1));
    const portraitReveal = ease(mapRange(progress, 0.14, 0.5, 0, 1));
    const bioReveal = ease(mapRange(progress, 0.32, 0.64, 0, 1));
    const toolkitReveal = ease(mapRange(progress, 0.58, 0.9, 0, 1));

    aboutIntro.style.transform = `translate3d(-50%, calc(-50% + ${(-introExit * 150).toFixed(1)}px), 0)`;
    aboutIntro.style.opacity = (1 - introExit).toFixed(3);
    aboutLeft.style.transform = `translate3d(0, ${(70 * (1 - portraitReveal)).toFixed(1)}px, 0)`;
    aboutLeft.style.opacity = portraitReveal.toFixed(3);
    aboutSide.style.transform = `translate3d(0, ${(28 * (1 - bioReveal)).toFixed(1)}px, 0)`;
    aboutSide.style.opacity = bioReveal.toFixed(3);
    if (toolkit) {
      toolkit.style.transform = `translate3d(0, ${(22 * (1 - toolkitReveal)).toFixed(1)}px, 0)`;
      toolkit.style.opacity = toolkitReveal.toFixed(3);
    }
    toolkitTools.forEach((tool, index) => {
      const stagger = ease(mapRange(progress, 0.62 + index * 0.025, 0.82 + index * 0.025, 0, 1));
      tool.style.transform = `translateY(${(12 * (1 - stagger)).toFixed(1)}px)`;
      tool.style.opacity = stagger.toFixed(3);
    });
  };

  updateAboutStory();
  window.addEventListener("scroll", updateAboutStory, { passive: true });
  window.addEventListener("resize", updateAboutStory);
} else if (aboutIntro && aboutLeft && aboutSide) {
  aboutIntro.style.transform = "translate(-50%, -50%)";
}


if (revealItems.length && !prefersReducedMotion.matches) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.2,
      rootMargin: "0px 0px -10% 0px",
    }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

if (
  cursorAura &&
  window.matchMedia("(pointer: fine)").matches &&
  !prefersReducedMotion.matches
) {
  document.body.classList.add("cursor-enhanced");

  const showAura = () => cursorAura.classList.add("is-visible");
  const hideAura = () => {
    cursorAura.classList.remove("is-visible");
    cursorAura.classList.remove("is-pressed");
  };

  window.addEventListener(
    "mousemove",
    (event) => {
      cursorAura.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%) scale(${cursorAura.classList.contains("is-pressed") ? 0.88 : 1})`;
      showAura();
    },
    { passive: true }
  );

  window.addEventListener("mouseenter", showAura);
  window.addEventListener("mouseleave", hideAura);
  window.addEventListener("mousedown", () => cursorAura.classList.add("is-pressed"));
  window.addEventListener("mouseup", () => cursorAura.classList.remove("is-pressed"));
}

const backToTop = document.querySelector('.back-to-top');
if (backToTop) {
  const updateBackToTop = () => {
    const mobile = window.matchMedia('(max-width: 640px)').matches;
    const coveredSectionVisible = mobile && ['projects', 'contact'].some((id) => {
      const section = document.getElementById(id);
      if (!section) return false;
      const rect = section.getBoundingClientRect();
      return rect.top < window.innerHeight && rect.bottom > 0;
    });
    backToTop.classList.toggle('is-visible', window.scrollY > 480 && !coveredSectionVisible);
  };
  updateBackToTop();
  window.addEventListener('scroll', updateBackToTop, { passive: true });
}

const copyEmailButton = document.querySelector('.copy-email');
const copyEmailFeedback = document.querySelector('.copy-feedback');
const jeeyaEmail = 'jeeyashrivastavastava49@gmail.com';
if (copyEmailButton && copyEmailFeedback) {
  copyEmailButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(jeeyaEmail);
      copyEmailFeedback.textContent = 'Email copied';
    } catch {
      copyEmailFeedback.textContent = 'Copy unavailable. Select the email address to copy it.';
    }
  });
}
