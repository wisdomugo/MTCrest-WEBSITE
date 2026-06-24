
    /* ── Nav shadow on scroll ──────────────────────────────────── */
    const nav       = document.getElementById('site-nav');
    const hamburger = document.getElementById('nav-hamburger');
    const mobileMenu = document.getElementById('mobile-menu');

    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });

    /* ── Mobile menu ───────────────────────────────────────────── */
    function openMenu() {
      mobileMenu.removeAttribute('hidden');
      requestAnimationFrame(() => {
        mobileMenu.classList.add('open');
        hamburger.classList.add('open');
        hamburger.setAttribute('aria-expanded', 'true');
        hamburger.setAttribute('aria-label', 'Close navigation menu');
        document.body.style.overflow = 'hidden';
      });
    }

    function closeMenu() {
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.setAttribute('aria-label', 'Open navigation menu');
      document.body.style.overflow = '';
      setTimeout(() => mobileMenu.setAttribute('hidden', ''), 400);
    }

    hamburger.addEventListener('click', () => {
      mobileMenu.classList.contains('open') ? closeMenu() : openMenu();
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        closeMenu();
        hamburger.focus();
      }
    });

    /* ── Scroll reveal for pathway cards ──────────────────────── */
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    /* ── Pathway card keyboard focus ───────────────────────────── */
    document.querySelectorAll('.pathway-card').forEach(card => {
      card.addEventListener('focus', () => card.classList.add('focused'));
      card.addEventListener('blur',  () => card.classList.remove('focused'));
    });

    /* ── Facilities slider ─────────────────────────────────────── */
    (function () {
      const tabs    = document.querySelectorAll('.fac-tab');
      const groups  = document.querySelectorAll('.fac-group');
      const prevBtn = document.getElementById('fac-prev');
      const nextBtn = document.getElementById('fac-next');
      const dotsEl  = document.getElementById('fac-dots');
      const counter = document.getElementById('fac-counter');
      const capLabel = document.getElementById('cap-label');
      const capTitle = document.getElementById('cap-title');
      const capDesc  = document.getElementById('cap-desc');
      const facPanel = document.getElementById('fac-panel');

      /* Guard — this page has no facilities markup (e.g. interior
         pages other than the homepage). Without this, the
         addEventListener calls below throw on null elements and
         silently kill every script that follows in this file
         (stats counter, newsletter form, mobile scroll dots). */
      if (!groups.length || !prevBtn || !nextBtn || !dotsEl || !counter || !facPanel) return;

      let activeGroup = 0;   /* which category tab is active */
      let slideIndex  = 0;   /* which slide within that group */

      /* Build per-group slide state */
      const state = Array.from(groups).map(g => ({
        track:  g.querySelector('.fac-track'),
        slides: g.querySelectorAll('.fac-slide'),
        count:  g.querySelectorAll('.fac-slide').length,
      }));

      /* ── Build dot indicators ──────────────────────────────── */
      function buildDots(count) {
        dotsEl.innerHTML = '';
        for (let i = 0; i < count; i++) {
          const d = document.createElement('button');
          d.className = 'fac-slide-dot' + (i === slideIndex ? ' active' : '');
          d.setAttribute('aria-label', `Image ${i + 1}`);
          d.addEventListener('click', () => goToSlide(i));
          dotsEl.appendChild(d);
        }
      }

      /* ── Update caption from active group ─────────────────── */
      function updateCaption() {
        const g = groups[activeGroup];
        capLabel.innerHTML = g.dataset.label;
        capTitle.textContent = g.dataset.title;
        capDesc.textContent  = g.dataset.desc;
      }

      /* ── Go to slide within current group ─────────────────── */
      function goToSlide(idx) {
        const s = state[activeGroup];
        slideIndex = (idx + s.count) % s.count;
        s.track.style.transform = `translateX(-${slideIndex * 100}%)`;

        /* Set track width to fit all slides */
        s.track.style.width = `${s.count * 100}%`;

        /* Update dots */
        dotsEl.querySelectorAll('.fac-slide-dot').forEach((d, i) => {
          d.classList.toggle('active', i === slideIndex);
        });

        /* Update counter */
        counter.textContent = `${slideIndex + 1} / ${s.count}`;
      }

      /* ── Switch category tab ───────────────────────────────── */
      function switchGroup(idx) {
        activeGroup = idx;
        slideIndex  = 0;

        /* Update tab buttons */
        tabs.forEach((t, i) => {
          t.classList.toggle('active', i === idx);
          t.setAttribute('aria-selected', i === idx ? 'true' : 'false');
        });

        /* Show correct group */
        groups.forEach((g, i) => g.classList.toggle('active', i === idx));

        /* Initialise the track width */
        const s = state[idx];
        s.track.style.width  = `${s.count * 100}%`;
        s.track.style.transform = 'translateX(0)';

        buildDots(s.count);
        counter.textContent = `1 / ${s.count}`;
        updateCaption();
      }

      /* ── Attach tab click listeners ────────────────────────── */
      tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => switchGroup(i));
      });

      /* ── Arrow listeners ───────────────────────────────────── */
      prevBtn.addEventListener('click', () => goToSlide(slideIndex - 1));
      nextBtn.addEventListener('click', () => goToSlide(slideIndex + 1));

      /* ── Keyboard arrow support ────────────────────────────── */
      document.getElementById('fac-panel').addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft')  goToSlide(slideIndex - 1);
        if (e.key === 'ArrowRight') goToSlide(slideIndex + 1);
      });

      /* ── Touch / swipe support ─────────────────────────────── */
      let touchStartX = 0;
      const panel = document.getElementById('fac-panel');
      panel.addEventListener('touchstart', e => {
        touchStartX = e.touches[0].clientX;
      }, { passive: true });
      panel.addEventListener('touchend', e => {
        const diff = touchStartX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 40) goToSlide(diff > 0 ? slideIndex + 1 : slideIndex - 1);
      }, { passive: true });

      /* ── Initialise first group ────────────────────────────── */
      switchGroup(0);
    })();

    /* ── Statistics count-up animation ────────────────────────── */
    /*
      Fires once when the stats section enters the viewport.
      Each .stat-card-number with data-mode="countup" animates
      from 0 to its data-target value over 1.8s using easeOut.
      data-mode="year" skips animation — year is always static.
    */
    (function () {
      const statNumbers = document.querySelectorAll('.stat-card-number[data-mode="countup"]');

      function easeOut(t) {
        return 1 - Math.pow(1 - t, 3); /* cubic ease-out */
      }

      function animateCounter(el) {
        const target   = parseInt(el.dataset.target, 10);
        const suffix   = el.dataset.suffix || '';
        const duration = 1800; /* ms */
        const start    = performance.now();

        function step(now) {
          const elapsed  = now - start;
          const progress = Math.min(elapsed / duration, 1);
          const value    = Math.round(easeOut(progress) * target);
          el.textContent = value.toLocaleString() + suffix;
          if (progress < 1) requestAnimationFrame(step);
        }

        requestAnimationFrame(step);
      }

      /* Trigger when stats section scrolls into view */
      const statsSection = document.getElementById('stats');

      if (statsSection) {
        const statsObserver = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              statNumbers.forEach(el => animateCounter(el));
              statsObserver.disconnect(); /* fire once only */
            }
          });
        }, { threshold: 0.30 });

        statsObserver.observe(statsSection);
      }
    })();

    /* ── Testimonials carousel ─────────────────────────────────── */
    (function () {
      const track    = document.getElementById('testi-track');
      const slides   = track ? track.querySelectorAll('.testimonial-slide') : [];
      const dots     = document.querySelectorAll('.testimonials-dot');
      const prevBtn  = document.getElementById('testi-prev');
      const nextBtn  = document.getElementById('testi-next');
      const total    = slides.length;

      if (!track || total === 0) return;

      let current   = 0;
      let autoTimer = null;

      function goTo(idx) {
        current = (idx + total) % total;
        track.style.transform = `translateX(-${current * 100}%)`;
        dots.forEach((d, i) => d.classList.toggle('active', i === current));
      }

      /* Auto-rotate every 4s, pauses on hover */
      function startAuto() {
        autoTimer = setInterval(() => goTo(current + 1), 4000);
      }

      function stopAuto() {
        clearInterval(autoTimer);
      }

      prevBtn.addEventListener('click', () => { goTo(current - 1); stopAuto(); startAuto(); });
      nextBtn.addEventListener('click', () => { goTo(current + 1); stopAuto(); startAuto(); });

      dots.forEach(d => {
        d.addEventListener('click', () => {
          goTo(parseInt(d.dataset.idx, 10));
          stopAuto();
          startAuto();
        });
      });

      /* Pause auto on hover */
      const carousel = document.querySelector('.testimonials-carousel');
      if (carousel) {
        carousel.addEventListener('mouseenter', stopAuto);
        carousel.addEventListener('mouseleave', startAuto);
      }

      /* Touch swipe */
      let touchX = 0;
      track.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
      track.addEventListener('touchend', e => {
        const diff = touchX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 40) {
          goTo(diff > 0 ? current + 1 : current - 1);
          stopAuto(); startAuto();
        }
      }, { passive: true });

      /* Keyboard support */
      document.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft')  { goTo(current - 1); stopAuto(); startAuto(); }
        if (e.key === 'ArrowRight') { goTo(current + 1); stopAuto(); startAuto(); }
      });

      startAuto();
    })();

    /* ── Newsletter form ───────────────────────────────────────── */
    /*
      Front-end only demo behaviour — shows a success message and
      clears the input. Real implementation would POST to a
      newsletter service (Mailchimp, ConvertKit, custom API, etc).
    */
    const newsletterForm   = document.getElementById('newsletter-form');
    const newsletterEmail  = document.getElementById('newsletter-email');
    const newsletterSuccess = document.getElementById('newsletter-success');

    if (newsletterForm) {
      newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!newsletterEmail.value) return;

        /* REPLACE: send newsletterEmail.value to real backend/service here */
        newsletterSuccess.classList.add('visible');
        newsletterForm.reset();

        setTimeout(() => {
          newsletterSuccess.classList.remove('visible');
        }, 5000);
      });
    }

    /* ── Mobile scroll dots ────────────────────────────────────── */
    const strip = document.getElementById('pathway-strip');
    const dots  = document.querySelectorAll('.pathway-dot');
    const cards = document.querySelectorAll('.pathway-card');

    if (strip && dots.length) {
      strip.addEventListener('scroll', () => {
        const cardW = (cards[0]?.offsetWidth || 0) + 16;
        const idx   = Math.round(strip.scrollLeft / cardW);
        dots.forEach((d, i) => d.classList.toggle('active', i === idx));
      }, { passive: true });
    }

    /* ── FAQ accordion ──────────────────────────────────────────── */
    /*
      Single-open-at-a-time accordion. Guarded — only runs on pages
      with .faq-accordion markup (currently: Admissions). max-height
      is set inline via scrollHeight so the CSS transition can
      animate to an unknown content height.
    */
    (function () {
      const items = document.querySelectorAll('.faq-item');
      if (!items.length) return;

      items.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer   = item.querySelector('.faq-answer');
        if (!question || !answer) return;

        question.addEventListener('click', () => {
          const isOpen = item.classList.contains('open');

          /* Close every other item first */
          items.forEach(other => {
            if (other === item) return;
            other.classList.remove('open');
            const otherQ = other.querySelector('.faq-question');
            const otherA = other.querySelector('.faq-answer');
            if (otherQ) otherQ.setAttribute('aria-expanded', 'false');
            if (otherA) otherA.style.maxHeight = '';
          });

          /* Toggle this item */
          if (isOpen) {
            item.classList.remove('open');
            question.setAttribute('aria-expanded', 'false');
            answer.style.maxHeight = '';
          } else {
            item.classList.add('open');
            question.setAttribute('aria-expanded', 'true');
            answer.style.maxHeight = answer.scrollHeight + 'px';
          }
        });
      });
    })();

    /* ── Admissions inquiry form ──────────────────────────────────── */
    /*
      Front-end only demo behaviour — same documented pattern as the
      newsletter form above: shows a success message and resets the
      form. Guarded — only runs on the Admissions page.
      [PLACEHOLDER — wire to a real backend/email service before launch]
    */
    const admissionsForm    = document.getElementById('admissions-form');
    const admissionsSuccess = document.getElementById('af-success');

    if (admissionsForm) {
      admissionsForm.addEventListener('submit', (e) => {
        e.preventDefault();

        /* REPLACE: send form data to real backend/email service here */
        if (admissionsSuccess) admissionsSuccess.classList.add('visible');
        admissionsForm.reset();

        if (admissionsSuccess) {
          setTimeout(() => {
            admissionsSuccess.classList.remove('visible');
          }, 6000);
        }
      });
    }


    /* ============================================================
       FACILITIES PAGE — Facility Explorer tab switcher
       Null-guarded. Crossfade panel transition.
       Thumbnail swap updates main photo background.
    ============================================================ */
    (function () {
      const explorer = document.querySelector('.fac-explorer');
      if (!explorer) return;

      const tabs   = explorer.querySelectorAll('.fac-exp-tab');
      const panels = explorer.querySelectorAll('.fac-exp-panel');

      /* Activate a panel with crossfade */
      function activatePanel(panel) {
        panel.classList.add('active');
        /* Trigger transition on next frame so display:block registers first */
        requestAnimationFrame(() => {
          requestAnimationFrame(() => panel.classList.add('visible'));
        });
      }

      /* Deactivate all panels */
      function deactivatePanels() {
        panels.forEach(p => {
          p.classList.remove('visible');
          /* Remove active after transition ends */
          p.addEventListener('transitionend', () => {
            if (!p.classList.contains('visible')) p.classList.remove('active');
          }, { once: true });
        });
      }

      /* Tab click */
      tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => {
          if (tab.classList.contains('active')) return;

          /* Update tab states */
          tabs.forEach(t => {
            t.classList.remove('active');
            t.setAttribute('aria-selected', 'false');
          });
          tab.classList.add('active');
          tab.setAttribute('aria-selected', 'true');

          /* Swap panels */
          deactivatePanels();
          const target = document.getElementById(tab.getAttribute('aria-controls'));
          if (target) activatePanel(target);
        });
      });

      /* Thumbnail swap — updates main photo within that panel */
      explorer.querySelectorAll('.fac-exp-thumb').forEach(thumb => {
        thumb.addEventListener('click', () => {
          const panel = thumb.closest('.fac-exp-panel');
          if (!panel) return;

          /* Active ring moves to clicked thumb */
          panel.querySelectorAll('.fac-exp-thumb').forEach(t => {
            t.classList.remove('active');
            t.setAttribute('aria-label', t.getAttribute('aria-label').replace(' — active', ''));
          });
          thumb.classList.add('active');

          /* Update aria-label */
          const currentLabel = thumb.getAttribute('aria-label');
          if (!currentLabel.includes('— active')) {
            thumb.setAttribute('aria-label', currentLabel + ' — active');
          }

          /* Swap the main photo background from the thumbnail's inner div */
          const thumbImg    = thumb.querySelector('.fac-thumb-img');
          const mainPhoto   = panel.querySelector('.fac-exp-main-photo');
          const mainInner   = mainPhoto ? mainPhoto.querySelector('[class*="fac-ph-"]') : null;
          if (thumbImg && mainInner) {
            /* Copy background from thumb to main */
            mainInner.style.background = window.getComputedStyle(thumbImg).background;
          }
        });
      });

      /* Initialise first panel visible */
      const firstPanel = explorer.querySelector('.fac-exp-panel.active');
      if (firstPanel) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => firstPanel.classList.add('visible'));
        });
      }
    })();


    /* ============================================================
       FACILITIES PAGE — Before & After slider
       Null-guarded. Pointer / touch events drive --fac-split.
       Keyboard: left/right arrow adjust by 5%.
    ============================================================ */
    (function () {
      const slider = document.getElementById('fac-ba-slider');
      if (!slider) return;

      let dragging = false;

      function setPosition(clientX) {
        const rect  = slider.getBoundingClientRect();
        const ratio = Math.max(0.05, Math.min(0.95, (clientX - rect.left) / rect.width));
        slider.style.setProperty('--fac-split', (ratio * 100) + '%');
      }

      /* Pointer events (covers mouse + stylus + touch via pointer API) */
      slider.addEventListener('pointerdown', e => {
        dragging = true;
        slider.setPointerCapture(e.pointerId);
        setPosition(e.clientX);
      });

      slider.addEventListener('pointermove', e => {
        if (!dragging) return;
        setPosition(e.clientX);
      });

      slider.addEventListener('pointerup',     () => { dragging = false; });
      slider.addEventListener('pointercancel', () => { dragging = false; });

      /* Keyboard: arrow keys on the slider element */
      const btn = slider.querySelector('.fac-ba-btn');
      if (btn) {
        btn.addEventListener('keydown', e => {
          const current = parseFloat(
            slider.style.getPropertyValue('--fac-split') || '50'
          );
          if (e.key === 'ArrowLeft')  {
            e.preventDefault();
            slider.style.setProperty('--fac-split', Math.max(5, current - 5) + '%');
          }
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            slider.style.setProperty('--fac-split', Math.min(95, current + 5) + '%');
          }
        });
      }
    })();


    /* ============================================================
       FACILITIES PAGE — Gallery filter tabs
       Null-guarded. Toggles .fac-hidden on gallery items by
       data-category matching the active filter's data-filter.
    ============================================================ */
    (function () {
      const filterBar = document.querySelector('.fac-gallery-filters');
      if (!filterBar) return;

      const filters = filterBar.querySelectorAll('.fac-gallery-filter');
      const items   = document.querySelectorAll('.fac-gallery-item');

      filters.forEach(btn => {
        btn.addEventListener('click', () => {
          /* Update button states */
          filters.forEach(b => {
            b.classList.remove('active');
            b.setAttribute('aria-selected', 'false');
          });
          btn.classList.add('active');
          btn.setAttribute('aria-selected', 'true');

          const filter = btn.dataset.filter;

          /* Show / hide items */
          items.forEach(item => {
            const match = filter === 'all' || item.dataset.category === filter;
            item.classList.toggle('fac-hidden', !match);
          });
        });
      });
    })();


    /* ============================================================
       FACILITIES PAGE — Photo gallery lightbox
       Null-guarded. Keyboard nav + focus trap + ESC close.
       Only gallery cards (.fac-gallery-card) trigger it.
    ============================================================ */
    (function () {
      const grid       = document.getElementById('fac-gallery-grid');
      const lightbox   = document.getElementById('fac-lightbox');
      const imgEl      = document.getElementById('fac-lightbox-img');
      const captionEl  = document.getElementById('fac-lightbox-caption');
      const closeBtn   = document.getElementById('fac-lightbox-close');
      const prevBtn    = document.getElementById('fac-lightbox-prev');
      const nextBtn    = document.getElementById('fac-lightbox-next');

      if (!grid || !lightbox || !imgEl) return;

      let cards       = [];
      let currentIdx  = 0;

      function buildCardList() {
        cards = Array.from(grid.querySelectorAll('.fac-gallery-card:not(.fac-hidden-card)'));
      }

      function openLightbox(idx) {
        buildCardList();
        currentIdx = idx;
        showSlide(currentIdx);
        lightbox.removeAttribute('hidden');
        /* Prevent body scroll */
        document.body.style.overflow = 'hidden';
        /* Focus close button */
        closeBtn.focus();
      }

      function closeLightbox() {
        lightbox.setAttribute('hidden', '');
        document.body.style.overflow = '';
        /* Return focus to the card that opened it */
        if (cards[currentIdx]) cards[currentIdx].focus();
      }

      function showSlide(idx) {
        currentIdx = (idx + cards.length) % cards.length;
        const card     = cards[currentIdx];
        const imgChild = card ? card.querySelector('[class*="fac-ph-g"]') : null;

        if (imgEl && imgChild) {
          imgEl.style.background = window.getComputedStyle(imgChild).background;
        }
        if (captionEl && card) {
          captionEl.textContent = card.dataset.caption || '';
        }
      }

      /* Attach click to each gallery card */
      grid.addEventListener('click', e => {
        const card = e.target.closest('.fac-gallery-card');
        if (!card) return;
        buildCardList();
        const idx = cards.indexOf(card);
        if (idx !== -1) openLightbox(idx);
      });

      closeBtn.addEventListener('click', closeLightbox);
      prevBtn.addEventListener('click',  () => showSlide(currentIdx - 1));
      nextBtn.addEventListener('click',  () => showSlide(currentIdx + 1));

      /* Keyboard navigation */
      lightbox.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft')  showSlide(currentIdx - 1);
        if (e.key === 'ArrowRight') showSlide(currentIdx + 1);
        if (e.key === 'Escape')     closeLightbox();

        /* Focus trap: tab cycles between close, prev, next */
        if (e.key === 'Tab') {
          const focusable = [closeBtn, prevBtn, nextBtn];
          const first = focusable[0];
          const last  = focusable[focusable.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault(); last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault(); first.focus();
          }
        }
      });

      /* Click backdrop to close */
      lightbox.addEventListener('click', e => {
        if (e.target === lightbox) closeLightbox();
      });
    })();


    /* ============================================================
       FACILITIES PAGE — YouTube click-to-load embed
       Null-guarded. Replaces poster + play button with iframe
       on click. Video ID comes from data-yt-id attribute.
    ============================================================ */
    (function () {
      const wrapper = document.getElementById('fac-yt-wrapper');
      if (!wrapper) return;

      const ytId = wrapper.dataset.ytId;
      if (!ytId || ytId === 'REPLACE_YOUTUBE_ID') return;

      wrapper.addEventListener('click', function onceClick() {
        const iframe = document.createElement('iframe');
        iframe.src = `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`;
        iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
        iframe.allowFullscreen = true;
        iframe.title = 'Mountain Crest Schools campus walkthrough video';
        wrapper.innerHTML = '';
        wrapper.appendChild(iframe);
        wrapper.removeEventListener('click', onceClick);
      });
    })();


    /* ============================================================
       FACILITIES PAGE — Book a Tour form
       Null-guarded. Front-end validation + success state.
       [PLACEHOLDER — wire to real backend before launch]
    ============================================================ */
    (function () {
      const form    = document.getElementById('fac-tour-form');
      const success = document.getElementById('tour-success');
      if (!form) return;

      form.addEventListener('submit', e => {
        e.preventDefault();

        /* Basic required field check */
        let valid = true;
        form.querySelectorAll('[required]').forEach(el => {
          if (!el.value.trim()) {
            valid = false;
            el.style.borderColor = '#c0392b';
            el.addEventListener('input', () => {
              el.style.borderColor = '';
            }, { once: true });
          }
        });

        if (!valid) {
          /* Scroll to first empty required field */
          const first = form.querySelector('[required]:placeholder-shown, [required][value=""]');
          if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }

        /* REPLACE: POST form data to real backend / email service here */
        if (success) {
          success.classList.add('visible');
          form.reset();
          setTimeout(() => success.classList.remove('visible'), 7000);
        }
      });
    })();


    /* ============================================================
       FACILITIES PAGE — Facilities stats count-up
       Separate from the homepage stats observer because this
       section has a different ID (fac-stats) and uses
       .fac-stat-number instead of .stat-card-number.
    ============================================================ */
    (function () {
      const section = document.getElementById('fac-stats');
      if (!section) return;

      const numbers = section.querySelectorAll('.fac-stat-number[data-target]');
      if (!numbers.length) return;

      function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

      function animateCounter(el) {
        const target   = parseInt(el.dataset.target, 10);
        const suffix   = el.dataset.suffix || '';
        const duration = 1600;
        const start    = performance.now();

        (function step(now) {
          const elapsed  = now - start;
          const progress = Math.min(elapsed / duration, 1);
          el.textContent = Math.round(easeOut(progress) * target) + suffix;
          if (progress < 1) requestAnimationFrame(step);
        })(performance.now());
      }

      const obs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            numbers.forEach(animateCounter);
            obs.disconnect();
          }
        });
      }, { threshold: 0.30 });

      obs.observe(section);
    })();



    /* ============================================================
       NEWS & EVENTS PAGE — News filter tabs + Load More
       Null-guarded on .ne-article-grid.
       Filter: hides/shows cards by data-category matching data-filter.
       Load More: reveals ne-card-hidden cards 3 at a time.
    ============================================================ */
    (function () {
      const grid     = document.getElementById('ne-article-grid');
      const filterBar = document.getElementById('ne-news-filter');
      const loadBtn  = document.getElementById('ne-load-more');
      if (!grid || !filterBar) return;

      const tabs  = filterBar.querySelectorAll('.ne-filter-tab');
      const cards = Array.from(grid.querySelectorAll('.ne-article-card'));

      /* ── Filter logic ─────────────────────────────────────── */
      tabs.forEach(tab => {
        tab.addEventListener('click', () => {
          const filter = tab.dataset.filter;

          /* Update active tab */
          tabs.forEach(t => {
            t.classList.remove('ne-filter-active');
            t.setAttribute('aria-selected', 'false');
          });
          tab.classList.add('ne-filter-active');
          tab.setAttribute('aria-selected', 'true');

          /* Show/hide cards. Hidden cards (ne-card-hidden) stay hidden
             regardless of category match — they are controlled by Load More. */
          cards.forEach(card => {
            const isHidden  = card.classList.contains('ne-card-hidden');
            const matches   = filter === 'all' || card.dataset.category === filter;

            if (!matches) {
              card.classList.add('ne-filtered-out');
            } else if (!isHidden) {
              card.classList.remove('ne-filtered-out');
            }
          });

          /* Show/hide Load More based on whether hidden+matching cards exist */
          if (loadBtn) {
            const hiddenMatch = cards.some(c =>
              c.classList.contains('ne-card-hidden') &&
              (filter === 'all' || c.dataset.category === filter)
            );
            loadBtn.style.display = hiddenMatch ? '' : 'none';
          }
        });
      });

      /* ── Load More logic ──────────────────────────────────── */
      if (!loadBtn) return;

      loadBtn.addEventListener('click', () => {
        const hidden  = cards.filter(c => c.classList.contains('ne-card-hidden'));
        const toShow  = hidden.slice(0, 3);

        toShow.forEach(card => {
          card.classList.remove('ne-card-hidden');
          card.classList.remove('ne-filtered-out');
          /* Re-trigger reveal animation */
          card.classList.remove('visible');
          requestAnimationFrame(() => card.classList.add('visible'));
        });

        /* Disable button when all cards shown */
        if (hidden.length - toShow.length === 0) {
          loadBtn.textContent = 'All stories displayed';
          loadBtn.disabled = true;
          loadBtn.style.opacity = '0.5';
          loadBtn.style.cursor = 'default';
        }
      });
    })();


    /* ============================================================
       NEWS & EVENTS PAGE — Events "Add to Calendar" links
       Null-guarded on .ne-event-list.
       Generates a Google Calendar URL from data-date + data-title
       and opens it in a new tab on click.
    ============================================================ */
    (function () {
      const list = document.querySelector('.ne-event-list');
      if (!list) return;

      list.addEventListener('click', e => {
        const link = e.target.closest('.ne-cal-link');
        if (!link || !link.dataset.date || !link.dataset.title) return;

        e.preventDefault();

        const title = encodeURIComponent(link.dataset.title);
        const date  = link.dataset.date;   /* YYYYMMDD format */
        /* End date = same day (Google Calendar requires end = start+1 for all-day) */
        const endDate = incrementDate(date);
        const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${date}/${endDate}&details=Mountain+Crest+Schools+Event`;

        window.open(url, '_blank', 'noopener,noreferrer');
      });

      function incrementDate(dateStr) {
        /* dateStr = 'YYYYMMDD' — add one day */
        const y = parseInt(dateStr.slice(0, 4), 10);
        const m = parseInt(dateStr.slice(4, 6), 10) - 1;
        const d = parseInt(dateStr.slice(6, 8), 10);
        const next = new Date(y, m, d + 1);
        const pad  = n => String(n).padStart(2, '0');
        return `${next.getFullYear()}${pad(next.getMonth() + 1)}${pad(next.getDate())}`;
      }
    })();


    /* ============================================================
       NEWS & EVENTS PAGE — Gallery filter tabs
       Null-guarded on #ne-gallery-filter.
       data-gfilter attribute drives visibility toggle.
    ============================================================ */
    (function () {
      const filterBar = document.getElementById('ne-gallery-filter');
      const grid      = document.getElementById('ne-gallery-grid');
      if (!filterBar || !grid) return;

      const tabs  = filterBar.querySelectorAll('.ne-filter-tab');
      const cards = Array.from(grid.querySelectorAll('.ne-gallery-card'));

      tabs.forEach(tab => {
        tab.addEventListener('click', () => {
          const filter = tab.dataset.gfilter;

          /* Update active tab */
          tabs.forEach(t => {
            t.classList.remove('ne-filter-active');
            t.setAttribute('aria-selected', 'false');
          });
          tab.classList.add('ne-filter-active');
          tab.setAttribute('aria-selected', 'true');

          /* Show/hide cards */
          cards.forEach(card => {
            const matches = filter === 'all' || card.dataset.gcategory === filter;
            card.classList.toggle('ne-g-filtered', !matches);
          });
        });
      });
    })();


    /* ============================================================
       NEWS & EVENTS PAGE — School life gallery lightbox
       Null-guarded on #ne-gallery-grid.
       Separate from Facilities lightbox (different element IDs).
       Focus trap · ESC close · arrow key navigation.
    ============================================================ */
    (function () {
      const grid     = document.getElementById('ne-gallery-grid');
      const lightbox = document.getElementById('ne-lightbox');
      const imgEl    = document.getElementById('ne-lb-img');
      const captionEl= document.getElementById('ne-lb-caption');
      const closeBtn = document.getElementById('ne-lb-close');
      const prevBtn  = document.getElementById('ne-lb-prev');
      const nextBtn  = document.getElementById('ne-lb-next');
      if (!grid || !lightbox || !imgEl || !closeBtn) return;

      let cards      = [];
      let currentIdx = 0;
      let lastFocus  = null;

      function buildCardList() {
        cards = Array.from(grid.querySelectorAll('.ne-gallery-card:not(.ne-g-filtered)'));
      }

      function openLightbox(idx) {
        buildCardList();
        lastFocus  = document.activeElement;
        currentIdx = idx;
        showSlide(currentIdx);
        lightbox.removeAttribute('hidden');
        document.body.style.overflow = 'hidden';
        closeBtn.focus();
      }

      function closeLightbox() {
        lightbox.setAttribute('hidden', '');
        document.body.style.overflow = '';
        if (lastFocus) lastFocus.focus();
      }

      function showSlide(idx) {
        if (!cards.length) return;
        currentIdx = (idx + cards.length) % cards.length;
        const card = cards[currentIdx];

        /* Mirror the gradient background from the placeholder div */
        const ph = card ? card.querySelector('[class*="ne-g-ph-"]') : null;
        if (ph) {
          imgEl.style.background = window.getComputedStyle(ph).background;
        }
        if (captionEl) {
          captionEl.textContent = card ? (card.dataset.caption || '') : '';
        }
      }

      /* Click on gallery card to open */
      grid.addEventListener('click', e => {
        const card = e.target.closest('.ne-gallery-card');
        if (!card) return;
        buildCardList();
        const idx = cards.indexOf(card);
        if (idx !== -1) openLightbox(idx);
      });

      /* Keyboard open on gallery card */
      grid.addEventListener('keydown', e => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const card = e.target.closest('.ne-gallery-card');
        if (!card) return;
        e.preventDefault();
        buildCardList();
        const idx = cards.indexOf(card);
        if (idx !== -1) openLightbox(idx);
      });

      closeBtn.addEventListener('click', closeLightbox);
      prevBtn.addEventListener('click',  () => showSlide(currentIdx - 1));
      nextBtn.addEventListener('click',  () => showSlide(currentIdx + 1));

      lightbox.addEventListener('click', e => {
        if (e.target === lightbox) closeLightbox();
      });

      lightbox.addEventListener('keydown', e => {
        if (e.key === 'Escape')      { closeLightbox(); return; }
        if (e.key === 'ArrowLeft')   { showSlide(currentIdx - 1); return; }
        if (e.key === 'ArrowRight')  { showSlide(currentIdx + 1); return; }

        /* Focus trap: Tab cycles between close → prev → next */
        if (e.key === 'Tab') {
          const focusable = [closeBtn, prevBtn, nextBtn].filter(Boolean);
          const first = focusable[0];
          const last  = focusable[focusable.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault(); last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault(); first.focus();
          }
        }
      });
    })();


    /* ============================================================
       NEWS & EVENTS PAGE — Virtual tour YouTube click-to-load
       Null-guarded on #ne-yt-wrapper.
       Replaces poster + play button with iframe on click.
       Video ID comes from data-yt-id attribute.
    ============================================================ */
    (function () {
      const wrapper = document.getElementById('ne-yt-wrapper');
      if (!wrapper) return;

      const ytId = wrapper.dataset.ytId;
      if (!ytId || ytId === 'REPLACE_YOUTUBE_ID') return;

      function loadVideo() {
        const iframe   = document.createElement('iframe');
        iframe.src     = `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`;
        iframe.allow   = 'autoplay; encrypted-media; picture-in-picture';
        iframe.allowFullscreen = true;
        iframe.title   = 'Mountain Crest Schools campus walkthrough video';
        wrapper.innerHTML = '';
        wrapper.appendChild(iframe);
        wrapper.style.cursor = 'default';
      }

      wrapper.addEventListener('click', loadVideo, { once: true });

      /* Keyboard activation on the play button */
      const playBtn = wrapper.querySelector('.ne-yt-play-btn');
      if (playBtn) {
        playBtn.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            loadVideo();
          }
        });
      }
    })();


    /* ============================================================
       NEWS & EVENTS PAGE — Newsletter sign-up form
       Null-guarded on #ne-newsletter-form.
       Email validation + success state swap.
       Form action: [REPLACE with Mailchimp / ConvertKit endpoint]
    ============================================================ */
    (function () {
      const form    = document.getElementById('ne-newsletter-form');
      const success = document.getElementById('ne-newsletter-success');
      if (!form) return;

      form.addEventListener('submit', e => {
        e.preventDefault();

        const emailInput = form.querySelector('[type="email"]');
        const email = emailInput ? emailInput.value.trim() : '';

        /* Basic email format validation */
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          if (emailInput) {
            emailInput.style.borderColor = '#C0392B';
            emailInput.focus();
            emailInput.addEventListener('input', () => {
              emailInput.style.borderColor = '';
            }, { once: true });
          }
          return;
        }

        /* REPLACE: POST to Mailchimp / ConvertKit / other endpoint here */
        form.style.display = 'none';
        if (success) {
          success.removeAttribute('hidden');
          success.focus();
        }
      });
    })();


    /* ============================================================
       NEWS & EVENTS PAGE — Pulse Bar count-up
       Null-guarded on #ne-pulse.
       Same easeOut animation pattern as Facilities stats IIFE,
       targeting .ne-pulse-number[data-target] elements.
    ============================================================ */
    (function () {
      const section = document.getElementById('ne-pulse');
      if (!section) return;

      const numbers = section.querySelectorAll('.ne-pulse-number[data-target]');
      if (!numbers.length) return;

      function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

      function animateCounter(el) {
        const target   = parseInt(el.dataset.target, 10);
        const suffix   = el.dataset.suffix || '';
        const duration = 1400;
        const start    = performance.now();

        (function step(now) {
          const elapsed  = now - start;
          const progress = Math.min(elapsed / duration, 1);
          el.textContent = Math.round(easeOut(progress) * target) + suffix;
          if (progress < 1) requestAnimationFrame(step);
        })(performance.now());
      }

      const obs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            numbers.forEach(animateCounter);
            obs.disconnect();
          }
        });
      }, { threshold: 0.35 });

      obs.observe(section);
    })();



    /* ============================================================
       CONTACT PAGE — Enquiry form handler
       Null-guarded on #ct-enquiry-form.
       - Honeypot check (bots fill #ct-website, humans leave it blank)
       - Required field validation with inline error messages
       - Success state swap (no page reload)
       - Form action: mailto fallback; swap for fetch() POST when
         the client has a server-side endpoint ready.
    ============================================================ */
    (function () {
      const form       = document.getElementById('ct-enquiry-form');
      if (!form) return;

      const successEl  = document.getElementById('ct-form-success');
      const errorRegion = document.getElementById('ct-form-error-region');

      /* ── Field references ─────────────────────────────────── */
      const nameInput    = document.getElementById('ct-name');
      const emailInput   = document.getElementById('ct-email');
      const typeSelect   = document.getElementById('ct-enquiry-type');
      const messageArea  = document.getElementById('ct-message');
      const honeypot     = document.getElementById('ct-website');

      /* ── Error display helpers ────────────────────────────── */
      function setError(input, errorId, msg) {
        const errorEl = document.getElementById(errorId);
        if (!input || !errorEl) return;
        input.classList.add('ct-input--error');
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', errorId);
        errorEl.textContent = msg;
      }

      function clearError(input, errorId) {
        const errorEl = document.getElementById(errorId);
        if (!input || !errorEl) return;
        input.classList.remove('ct-input--error');
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
        errorEl.textContent = '';
      }

      function validateEmail(val) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      }

      /* Clear errors on input */
      if (nameInput)   nameInput.addEventListener('input',  () => clearError(nameInput, 'ct-name-error'));
      if (emailInput)  emailInput.addEventListener('input', () => clearError(emailInput, 'ct-email-error'));
      if (typeSelect)  typeSelect.addEventListener('change', () => clearError(typeSelect, 'ct-type-error'));
      if (messageArea) messageArea.addEventListener('input', () => clearError(messageArea, 'ct-message-error'));

      form.addEventListener('submit', function (e) {
        e.preventDefault();

        /* ── Honeypot: if filled, silently pretend success ──── */
        if (honeypot && honeypot.value.trim() !== '') {
          showSuccess();
          return;
        }

        /* ── Validate ──────────────────────────────────────── */
        let valid = true;

        const nameVal  = nameInput  ? nameInput.value.trim()  : '';
        const emailVal = emailInput ? emailInput.value.trim() : '';
        const typeVal  = typeSelect ? typeSelect.value        : '';
        const msgVal   = messageArea ? messageArea.value.trim() : '';

        if (!nameVal) {
          setError(nameInput, 'ct-name-error', 'Please enter your full name.');
          valid = false;
        }
        if (!emailVal || !validateEmail(emailVal)) {
          setError(emailInput, 'ct-email-error', 'Please enter a valid email address.');
          valid = false;
        }
        if (!typeVal) {
          setError(typeSelect, 'ct-type-error', 'Please select the nature of your enquiry.');
          valid = false;
        }
        if (!msgVal) {
          setError(messageArea, 'ct-message-error', 'Please include a message so we can help you.');
          valid = false;
        }

        if (!valid) {
          /* Focus first errored field */
          const firstError = form.querySelector('.ct-input--error');
          if (firstError) firstError.focus();
          if (errorRegion) errorRegion.textContent = 'Please correct the errors above and try again.';
          setTimeout(() => { if (errorRegion) errorRegion.textContent = ''; }, 4000);
          return;
        }

        /* ── Submit ───────────────────────────────────────── */
        /* REPLACE: POST to server-side endpoint here (fetch/XHR).
           Currently falls through to mailto: form action as fallback. */
        showSuccess();
      });

      function showSuccess() {
        form.style.display = 'none';
        if (successEl) {
          successEl.removeAttribute('hidden');
          successEl.focus();
        }
      }
    })();


    /* ============================================================
       CONTACT PAGE — Newsletter subscription form
       Null-guarded on #ct-newsletter-form.
       Email validation + success state swap.
       [REPLACE form action with Mailchimp / Brevo endpoint]
    ============================================================ */
    (function () {
      const form    = document.getElementById('ct-newsletter-form');
      const success = document.getElementById('ct-newsletter-success');
      if (!form) return;

      form.addEventListener('submit', function (e) {
        e.preventDefault();

        const emailInput = form.querySelector('[type="email"]');
        const email = emailInput ? emailInput.value.trim() : '';

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          if (emailInput) {
            emailInput.style.borderColor = '#C0392B';
            emailInput.focus();
            emailInput.addEventListener('input', () => {
              emailInput.style.borderColor = '';
            }, { once: true });
          }
          return;
        }

        /* REPLACE: POST to newsletter platform endpoint here */
        form.style.display = 'none';
        if (success) {
          success.removeAttribute('hidden');
          success.focus();
        }
      });
    })();


    /* ============================================================
       CONTACT PAGE — Footer newsletter form (contact page instance)
       Null-guarded on #footer-newsletter-form.
       Separate from the homepage #newsletter-form instance.
    ============================================================ */
    (function () {
      const form    = document.getElementById('footer-newsletter-form');
      const success = document.getElementById('footer-newsletter-success');
      if (!form) return;

      form.addEventListener('submit', function (e) {
        e.preventDefault();

        const emailInput = form.querySelector('[type="email"]');
        const email = emailInput ? emailInput.value.trim() : '';

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          if (emailInput) {
            emailInput.style.borderColor = '#C0392B';
            emailInput.focus();
            emailInput.addEventListener('input', () => {
              emailInput.style.borderColor = '';
            }, { once: true });
          }
          return;
        }

        /* REPLACE: POST to newsletter platform endpoint here */
        if (success) {
          form.style.display = 'none';
          success.style.display = 'flex';
        }
      });
    })();

