/* =========================================================
   Personal Portfolio - DOM interactions (Vanilla JavaScript)
   No Bootstrap or other JavaScript library is used.
   ========================================================= */

(() => {
  'use strict';

  const doc = document;
  const root = doc.documentElement;
  const body = doc.body;

  const STORAGE_KEYS = {
    theme: 'portfolio-theme',
    font: 'portfolio-font',
    palette: 'portfolio-palette',
  };

  const DEFAULTS = {
    themeIsDark: root.classList.contains('dark'),
    font: 'tajawal',
    palette: 'violet',
  };

  const palettes = {
    violet: {
      label: 'بنفسجي',
      primary: '#6366f1',
      secondary: '#8b5cf6',
      accent: '#ec4899',
    },
    ocean: {
      label: 'أزرق',
      primary: '#0284c7',
      secondary: '#2563eb',
      accent: '#14b8a6',
    },
    rose: {
      label: 'وردي',
      primary: '#e11d48',
      secondary: '#db2777',
      accent: '#f97316',
    },
    emerald: {
      label: 'أخضر',
      primary: '#059669',
      secondary: '#0d9488',
      accent: '#84cc16',
    },
    amber: {
      label: 'برتقالي',
      primary: '#d97706',
      secondary: '#ea580c',
      accent: '#e11d48',
    },
    indigo: {
      label: 'نيلي',
      primary: '#4f46e5',
      secondary: '#7c3aed',
      accent: '#06b6d4',
    },
    teal: {
      label: 'تركواز',
      primary: '#0f766e',
      secondary: '#0d9488',
      accent: '#38bdf8',
    },
    slate: {
      label: 'رمادي',
      primary: '#475569',
      secondary: '#64748b',
      accent: '#0ea5e9',
    },
  };

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      // The website still works when browser storage is unavailable.
    }
  }

  function removeStorage(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      // Ignore storage restrictions (for example, some file:// contexts).
    }
  }

  /* ---------------------------------------------------------
     1) Active navbar link while scrolling
     --------------------------------------------------------- */
  const header = doc.getElementById('header');
  const navLinks = Array.from(
    doc.querySelectorAll('#header .nav-links a[href^="#"]')
  );

  const navSections = navLinks
    .map((link) => ({
      link,
      section: doc.getElementById(link.getAttribute('href').slice(1)),
    }))
    .filter((item) => item.section);

  function setActiveNavLink(activeLink) {
    navLinks.forEach((link) => {
      const isActive = link === activeLink;
      link.classList.toggle('text-primary', isActive);
      link.classList.toggle('font-bold', isActive);
      link.classList.toggle('text-slate-600', !isActive);
      link.classList.toggle('dark:text-slate-300', !isActive);

      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateActiveNav() {
    if (!navSections.length) return;

    const headerOffset = header
      ? header.getBoundingClientRect().height + 30
      : 100;

    let current = navSections[0];

    navSections.forEach((item) => {
      if (item.section.getBoundingClientRect().top <= headerOffset) {
        current = item;
      }
    });

    // Make the final navigation item active when the page reaches its bottom.
    const pageBottom = window.scrollY + window.innerHeight;
    const documentHeight = doc.documentElement.scrollHeight;
    if (pageBottom >= documentHeight - 3) {
      current = navSections[navSections.length - 1];
    }

    setActiveNavLink(current.link);
  }

  /* ---------------------------------------------------------
     2) Dark / Light theme switch
     --------------------------------------------------------- */
  const themeToggle = doc.getElementById('theme-toggle-button');
  let isDarkTheme = DEFAULTS.themeIsDark;

  function applyTheme(darkMode, shouldSave = true) {
    isDarkTheme = Boolean(darkMode);
    root.classList.toggle('dark', isDarkTheme);

    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isDarkTheme));
      themeToggle.setAttribute(
        'aria-label',
        isDarkTheme ? 'التحويل إلى الوضع الفاتح' : 'التحويل إلى الوضع الداكن'
      );
    }

    if (shouldSave) {
      writeStorage(STORAGE_KEYS.theme, isDarkTheme ? 'dark' : 'light');
    }
  }

  const savedTheme = readStorage(STORAGE_KEYS.theme);
  if (savedTheme === 'dark' || savedTheme === 'light') {
    applyTheme(savedTheme === 'dark', false);
  } else {
    // The HTML file starts with class="dark", so keep that default initially.
    applyTheme(DEFAULTS.themeIsDark, false);
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      applyTheme(!isDarkTheme);
    });
  }

  /* ---------------------------------------------------------
     3) Portfolio filters (tabs) without Bootstrap
     --------------------------------------------------------- */
  const portfolioFilters = doc.getElementById('portfolio-filters');
  const portfolioItems = Array.from(
    doc.querySelectorAll('#portfolio-grid .portfolio-item')
  );
  const activeFilterClasses = [
    'bg-linear-to-r',
    'from-primary',
    'to-secondary',
    'text-white',
    'shadow-lg',
    'hover:shadow-lg',
    'hover:shadow-primary/50',
  ];
  const inactiveFilterClasses = [
    'bg-white',
    'dark:bg-slate-800',
    'text-slate-600',
    'dark:text-slate-300',
    'border',
    'border-slate-300',
    'dark:border-slate-700',
  ];

  function setPortfolioFilter(activeButton) {
    if (!activeButton) return;

    const selectedFilter = activeButton.dataset.filter || 'all';

    portfolioFilters.querySelectorAll('.portfolio-filter').forEach((button) => {
      const isActive = button === activeButton;
      button.classList.toggle('active', isActive);
      button.setAttribute('aria-selected', String(isActive));
      button.setAttribute('aria-pressed', String(isActive));
      button.setAttribute('tabindex', isActive ? '0' : '-1');

      if (isActive) {
        inactiveFilterClasses.forEach((className) =>
          button.classList.remove(className)
        );
        activeFilterClasses.forEach((className) =>
          button.classList.add(className)
        );
      } else {
        activeFilterClasses.forEach((className) =>
          button.classList.remove(className)
        );
        inactiveFilterClasses.forEach((className) =>
          button.classList.add(className)
        );
      }
    });

    portfolioItems.forEach((item) => {
      const itemCategory = item.dataset.category;
      const shouldShow =
        selectedFilter === 'all' || itemCategory === selectedFilter;

      item.classList.toggle('hidden', !shouldShow);
      item.setAttribute('aria-hidden', String(!shouldShow));
    });
  }

  if (portfolioFilters) {
    portfolioFilters.setAttribute('role', 'tablist');
    portfolioFilters.setAttribute('aria-label', 'تصنيفات الأعمال');

    const filterButtons = Array.from(
      portfolioFilters.querySelectorAll('.portfolio-filter')
    );

    filterButtons.forEach((button, index) => {
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', 'portfolio-grid');
      button.setAttribute('tabindex', button.classList.contains('active') ? '0' : '-1');
      button.addEventListener('click', () => setPortfolioFilter(button));

      // Keyboard navigation between the filter tabs.
      button.addEventListener('keydown', (event) => {
        let nextIndex = index;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          nextIndex = (index + 1) % filterButtons.length;
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          nextIndex = (index - 1 + filterButtons.length) % filterButtons.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = filterButtons.length - 1;
        } else {
          return;
        }

        event.preventDefault();
        filterButtons[nextIndex].focus();
        setPortfolioFilter(filterButtons[nextIndex]);
      });
    });

    // Keep the initial HTML selection and its matching cards in sync.
    const initiallyActive =
      filterButtons.find((button) => button.classList.contains('active')) ||
      filterButtons[0];
    if (initiallyActive) setPortfolioFilter(initiallyActive);
  }

  /* ---------------------------------------------------------
     4) Testimonials carousel
     - Responsive: 1 / 2 / 3 visible cards
     - Arrows, indicators, keyboard, and auto-play
     --------------------------------------------------------- */
  const testimonialsTrack = doc.getElementById('testimonials-carousel');
  const testimonialCards = testimonialsTrack
    ? Array.from(testimonialsTrack.querySelectorAll('.testimonial-card'))
    : [];
  const previousTestimonial = doc.getElementById('prev-testimonial');
  const nextTestimonial = doc.getElementById('next-testimonial');
  const indicatorContainer = doc.querySelector(
    '#testimonials .carousel-indicator'
  )?.parentElement;

  let testimonialIndex = 0;
  let visibleTestimonials = 1;
  let carouselTimer = null;
  let carouselIsPaused = false;

  function getVisibleTestimonials() {
    if (window.matchMedia('(min-width: 1024px)').matches) return 3;
    if (window.matchMedia('(min-width: 640px)').matches) return 2;
    return 1;
  }

  function getIndicatorButtons() {
    return indicatorContainer
      ? Array.from(indicatorContainer.querySelectorAll('.carousel-indicator'))
      : [];
  }

  function createIndicator(index) {
    const button = doc.createElement('button');
    button.type = 'button';
    button.className =
      'carousel-indicator w-3 h-3 rounded-full bg-slate-400 dark:bg-slate-600 transition-all duration-300 hover:scale-125 cursor-pointer';
    button.dataset.index = String(index);
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-label', `التوصية ${index + 1}`);
    button.setAttribute('aria-selected', 'false');
    button.tabIndex = -1;
    return button;
  }

  function syncIndicators(maxIndex) {
    if (!indicatorContainer) return;

    const needed = maxIndex + 1;
    let buttons = getIndicatorButtons();

    while (buttons.length < needed) {
      indicatorContainer.appendChild(createIndicator(buttons.length));
      buttons = getIndicatorButtons();
    }

    while (buttons.length > needed) {
      buttons[buttons.length - 1].remove();
      buttons = getIndicatorButtons();
    }

    buttons.forEach((button, index) => {
      button.dataset.index = String(index);
      button.setAttribute('aria-label', `التوصية ${index + 1}`);
      button.setAttribute('aria-selected', String(index === testimonialIndex));
      button.tabIndex = index === testimonialIndex ? 0 : -1;
      button.classList.toggle('bg-accent', index === testimonialIndex);
      button.classList.toggle('bg-slate-400', index !== testimonialIndex);
      button.classList.toggle('dark:bg-slate-600', index !== testimonialIndex);
      if (index === testimonialIndex) {
        button.classList.remove('dark:bg-slate-600');
      }
    });
  }

  function updateTestimonialsCarousel() {
    if (!testimonialsTrack || !testimonialCards.length) return;

    visibleTestimonials = Math.min(
      getVisibleTestimonials(),
      testimonialCards.length
    );
    const maxIndex = Math.max(
      0,
      testimonialCards.length - visibleTestimonials
    );
    testimonialIndex = Math.min(testimonialIndex, maxIndex);

    const cardWidth = testimonialCards[0].getBoundingClientRect().width;
    const direction = window.getComputedStyle(testimonialsTrack).direction;
    const movement = testimonialIndex * cardWidth * (direction === 'rtl' ? 1 : -1);

    testimonialsTrack.style.transform = `translateX(${movement}px)`;
    testimonialsTrack.setAttribute(
      'aria-label',
      `عرض آراء العملاء، ${testimonialIndex + 1} من ${maxIndex + 1}`
    );

    syncIndicators(maxIndex);
  }

  function goToTestimonial(index) {
    const maxIndex = Math.max(
      0,
      testimonialCards.length - visibleTestimonials
    );
    testimonialIndex = Math.max(0, Math.min(index, maxIndex));
    updateTestimonialsCarousel();
  }

  function showNextTestimonial() {
    const maxIndex = Math.max(
      0,
      testimonialCards.length - visibleTestimonials
    );
    goToTestimonial(testimonialIndex >= maxIndex ? 0 : testimonialIndex + 1);
  }

  function showPreviousTestimonial() {
    const maxIndex = Math.max(
      0,
      testimonialCards.length - visibleTestimonials
    );
    goToTestimonial(testimonialIndex <= 0 ? maxIndex : testimonialIndex - 1);
  }

  if (testimonialsTrack && testimonialCards.length) {
    updateTestimonialsCarousel();

    if (previousTestimonial) {
      previousTestimonial.addEventListener('click', showPreviousTestimonial);
    }
    if (nextTestimonial) {
      nextTestimonial.addEventListener('click', showNextTestimonial);
    }

    if (indicatorContainer) {
      indicatorContainer.addEventListener('click', (event) => {
        const indicator = event.target.closest('.carousel-indicator');
        if (!indicator || !indicatorContainer.contains(indicator)) return;
        goToTestimonial(Number(indicator.dataset.index));
      });

      indicatorContainer.addEventListener('keydown', (event) => {
        const current = event.target.closest('.carousel-indicator');
        if (!current) return;
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          showNextTestimonial();
          getIndicatorButtons()[testimonialIndex]?.focus();
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          showPreviousTestimonial();
          getIndicatorButtons()[testimonialIndex]?.focus();
        }
      });
    }

    testimonialsTrack.addEventListener('keydown', (event) => {
      if (event.target !== testimonialsTrack) return;
      if (event.key === 'ArrowRight') {
        showNextTestimonial();
      } else if (event.key === 'ArrowLeft') {
        showPreviousTestimonial();
      }
    });

    // Pause auto-play while the visitor interacts with the carousel.
    const carouselViewport = testimonialsTrack.parentElement;
    if (carouselViewport) {
      carouselViewport.addEventListener('mouseenter', () => {
        carouselIsPaused = true;
      });
      carouselViewport.addEventListener('mouseleave', () => {
        carouselIsPaused = false;
      });
      carouselViewport.addEventListener('focusin', () => {
        carouselIsPaused = true;
      });
      carouselViewport.addEventListener('focusout', (event) => {
        if (!carouselViewport.contains(event.relatedTarget)) {
          carouselIsPaused = false;
        }
      });
    }

    function startCarouselAutoPlay() {
      window.clearInterval(carouselTimer);
      carouselTimer = window.setInterval(() => {
        if (!carouselIsPaused && !doc.hidden) showNextTestimonial();
      }, 5000);
    }

    startCarouselAutoPlay();
    doc.addEventListener('visibilitychange', () => {
      if (doc.hidden) {
        window.clearInterval(carouselTimer);
        carouselTimer = null;
      } else {
        startCarouselAutoPlay();
      }
    });

    window.addEventListener('resize', () => {
      window.requestAnimationFrame(updateTestimonialsCarousel);
    });
  }

  /* ---------------------------------------------------------
     5) Settings sidebar: fonts and color palettes
     --------------------------------------------------------- */
  const settingsToggle = doc.getElementById('settings-toggle');
  const settingsSidebar = doc.getElementById('settings-sidebar');
  const closeSettingsButton = doc.getElementById('close-settings');
  const colorGrid = doc.getElementById('theme-colors-grid');
  const resetSettingsButton = doc.getElementById('reset-settings');
  let settingsOverlay = null;

  if (settingsSidebar) {
    settingsOverlay = doc.createElement('button');
    settingsOverlay.type = 'button';
    settingsOverlay.id = 'settings-overlay';
    settingsOverlay.className = 'opacity-0 invisible transition-opacity duration-300';
    settingsOverlay.setAttribute('aria-label', 'إغلاق لوحة تخصيص المظهر');
    settingsOverlay.setAttribute('aria-hidden', 'true');
    settingsOverlay.style.position = 'fixed';
    settingsOverlay.style.inset = '0';
    settingsOverlay.style.zIndex = '55';
    settingsOverlay.style.backgroundColor = 'rgba(15, 23, 42, 0.48)';
    settingsOverlay.style.border = '0';
    settingsOverlay.style.pointerEvents = 'none';
    doc.body.insertBefore(settingsOverlay, settingsSidebar);
  }

  function openSettings() {
    if (!settingsSidebar) return;
    settingsSidebar.classList.remove('translate-x-full');
    settingsSidebar.setAttribute('aria-hidden', 'false');

    if (settingsOverlay) {
      settingsOverlay.classList.remove('opacity-0', 'invisible');
      settingsOverlay.classList.add('opacity-100', 'visible');
      settingsOverlay.setAttribute('aria-hidden', 'false');
      settingsOverlay.style.pointerEvents = 'auto';
    }

    if (settingsToggle) {
      settingsToggle.setAttribute('aria-expanded', 'true');
    }

    closeSettingsButton?.focus();
  }

  function closeSettings(restoreFocus = true) {
    if (!settingsSidebar) return;
    settingsSidebar.classList.add('translate-x-full');
    settingsSidebar.setAttribute('aria-hidden', 'true');

    if (settingsOverlay) {
      settingsOverlay.classList.remove('opacity-100', 'visible');
      settingsOverlay.classList.add('opacity-0', 'invisible');
      settingsOverlay.setAttribute('aria-hidden', 'true');
      settingsOverlay.style.pointerEvents = 'none';
    }

    if (settingsToggle) {
      settingsToggle.setAttribute('aria-expanded', 'false');
      if (restoreFocus) settingsToggle.focus();
    }
  }

  settingsToggle?.addEventListener('click', () => {
    const isOpen = settingsToggle.getAttribute('aria-expanded') === 'true';
    if (isOpen) closeSettings(false);
    else openSettings();
  });
  closeSettingsButton?.addEventListener('click', () => closeSettings());
  settingsOverlay?.addEventListener('click', () => closeSettings());

  doc.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && settingsSidebar &&
        settingsSidebar.getAttribute('aria-hidden') === 'false') {
      closeSettings();
    }
  });

  function applyFont(fontName, shouldSave = true) {
    const allowedFonts = ['alexandria', 'tajawal', 'cairo'];
    const selectedFont = allowedFonts.includes(fontName) ? fontName : 'tajawal';

    body.classList.remove('font-alexandria', 'font-tajawal', 'font-cairo');
    body.classList.add(`font-${selectedFont}`);

    doc.querySelectorAll('.font-option').forEach((button) => {
      const isActive = button.dataset.font === selectedFont;
      button.classList.toggle('active', isActive);
      button.setAttribute('aria-checked', String(isActive));
      button.tabIndex = isActive ? 0 : -1;
    });

    if (shouldSave) writeStorage(STORAGE_KEYS.font, selectedFont);
  }

  function applyPalette(paletteName, shouldSave = true) {
    const selectedName = palettes[paletteName] ? paletteName : 'violet';
    const palette = palettes[selectedName];

    root.style.setProperty('--color-primary', palette.primary);
    root.style.setProperty('--color-secondary', palette.secondary);
    root.style.setProperty('--color-accent', palette.accent);

    if (colorGrid) {
      colorGrid.querySelectorAll('[data-palette]').forEach((button) => {
        const isActive = button.dataset.palette === selectedName;
        button.setAttribute('aria-pressed', String(isActive));
        button.classList.toggle('ring-2', isActive);
        button.classList.toggle('ring-offset-2', isActive);
        button.classList.toggle('ring-primary', isActive);
        button.style.transform = isActive ? 'scale(1.08)' : '';
      });
    }

    if (shouldSave) writeStorage(STORAGE_KEYS.palette, selectedName);
  }

  function buildColorOptions() {
    if (!colorGrid) return;
    colorGrid.replaceChildren();

    Object.entries(palettes).forEach(([name, palette]) => {
      const button = doc.createElement('button');
      button.type = 'button';
      button.dataset.palette = name;
      button.className =
        'w-12 h-12 rounded-xl border border-slate-300 dark:border-slate-600 shadow-sm transition-all duration-200 hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';
      button.style.background = `linear-gradient(135deg, ${palette.primary} 0 34%, ${palette.secondary} 34% 67%, ${palette.accent} 67% 100%)`;
      button.setAttribute('aria-label', `اختيار اللون ${palette.label}`);
      button.setAttribute('aria-pressed', 'false');
      button.title = palette.label;
      button.addEventListener('click', () => applyPalette(name));
      colorGrid.appendChild(button);
    });
  }

  doc.querySelectorAll('.font-option').forEach((button) => {
    button.addEventListener('click', () => applyFont(button.dataset.font));
  });

  buildColorOptions();
  applyFont(readStorage(STORAGE_KEYS.font) || DEFAULTS.font, false);
  applyPalette(readStorage(STORAGE_KEYS.palette) || DEFAULTS.palette, false);

  resetSettingsButton?.addEventListener('click', () => {
    removeStorage(STORAGE_KEYS.theme);
    removeStorage(STORAGE_KEYS.font);
    removeStorage(STORAGE_KEYS.palette);

    applyTheme(DEFAULTS.themeIsDark, false);
    applyFont(DEFAULTS.font, false);
    applyPalette(DEFAULTS.palette, false);
  });

  /* ---------------------------------------------------------
     6) Scroll-to-top button + one optimized scroll handler
     --------------------------------------------------------- */
  const scrollToTopButton = doc.getElementById('scroll-to-top');

  function updateScrollToTopButton() {
    if (!scrollToTopButton) return;
    const shouldShow = window.scrollY > 400;
    scrollToTopButton.classList.toggle('opacity-0', !shouldShow);
    scrollToTopButton.classList.toggle('invisible', !shouldShow);
    scrollToTopButton.classList.toggle('opacity-100', shouldShow);
    scrollToTopButton.classList.toggle('visible', shouldShow);
    scrollToTopButton.setAttribute('aria-hidden', String(!shouldShow));
    scrollToTopButton.tabIndex = shouldShow ? 0 : -1;
  }

  scrollToTopButton?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  let scrollFrameRequested = false;
  function handleScroll() {
    if (scrollFrameRequested) return;
    scrollFrameRequested = true;

    window.requestAnimationFrame(() => {
      updateActiveNav();
      updateScrollToTopButton();
      scrollFrameRequested = false;
    });
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', handleScroll);
  updateActiveNav();
  updateScrollToTopButton();
})();
