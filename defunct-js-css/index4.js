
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

