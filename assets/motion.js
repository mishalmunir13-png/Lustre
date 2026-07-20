/**
 * Lustre Theme - Motion Orchestrator Engine
 * Vanilla ES Module / IntersectionObserver System
 */

(function () {
  'use strict';

  const LustreMotion = {
    intensity: window.Lustre?.animationIntensity || 'full',
    prefersReduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,

    init() {
      if (this.prefersReduced || this.intensity === 'off') {
        this.disableAllAnimations();
        return;
      }

      this.initHeroSequence();
      this.initIntersectionObserver();
      this.initParallax();
    },

    disableAllAnimations() {
      document.documentElement.setAttribute('data-animation-intensity', 'off');
      document.querySelectorAll('[data-animate], .line-mask-text').forEach((el) => {
        el.setAttribute('data-animate-state', 'visible');
        el.classList.add('is-visible');
      });
    },

    initHeroSequence() {
      const hero = document.querySelector('.hero-section-wrapper');
      if (!hero) return;

      // Ensure hero painted element reveal
      requestAnimationFrame(() => {
        const lineTexts = hero.querySelectorAll('.line-mask-text');
        lineTexts.forEach((el, index) => {
          setTimeout(() => {
            el.classList.add('is-visible');
            el.setAttribute('data-animate-state', 'visible');
          }, index * 80);
        });

        const fadeEls = hero.querySelectorAll('[data-animate="fade-up"]');
        fadeEls.forEach((el) => {
          setTimeout(() => {
            el.setAttribute('data-animate-state', 'visible');
          }, 150);
        });

        const scaleMedia = hero.querySelector('.hero-media-scale');
        const revealOverlay = hero.querySelector('.hero-reveal-overlay');
        if (scaleMedia) scaleMedia.classList.add('is-visible');
        if (revealOverlay) revealOverlay.classList.add('is-visible');
      });
    },

    initIntersectionObserver() {
      const options = {
        root: null,
        rootMargin: '0px 0px -50px 0px',
        threshold: 0.15,
      };

      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target;
            target.setAttribute('data-animate-state', 'visible');
            
            // Handle internal line-masks if container
            const lineTexts = target.querySelectorAll('.line-mask-text');
            lineTexts.forEach((line, idx) => {
              setTimeout(() => {
                line.classList.add('is-visible');
              }, idx * 80);
            });

            // Trigger count up if available
            if (target.classList.contains('count-up-number') || target.querySelector('count-up-number')) {
              const countEl = target.tagName === 'COUNT-UP-NUMBER' ? target : target.querySelector('count-up-number');
              if (countEl && typeof countEl.startCount === 'function') {
                countEl.startCount();
              }
            }

            obs.unobserve(target);
          }
        });
      }, options);

      // Select all animatable targets below hero
      const targets = document.querySelectorAll('[data-animate]:not(.hero-section-wrapper [data-animate])');
      targets.forEach((target) => observer.observe(target));
    },

    initParallax() {
      if (this.intensity !== 'full' || window.innerWidth < 768) return;

      const parallaxEls = document.querySelectorAll('[data-parallax-speed]');
      if (!parallaxEls.length) return;

      let ticking = false;

      const onScroll = () => {
        if (!ticking) {
          requestAnimationFrame(() => {
            const scrollTop = window.scrollY;
            const windowHeight = window.innerHeight;

            parallaxEls.forEach((el) => {
              const speed = parseFloat(el.getAttribute('data-parallax-speed')) || 0.85;
              const rect = el.getBoundingClientRect();
              
              if (rect.top < windowHeight && rect.bottom > 0) {
                const offset = (scrollTop - (rect.top + scrollTop - windowHeight / 2)) * (1 - speed);
                el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
              }
            });

            ticking = false;
          });

          ticking = true;
        }
      };

      window.addEventListener('scroll', onScroll, { passive: true });
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => LustreMotion.init());
  } else {
    LustreMotion.init();
  }

  window.LustreMotion = LustreMotion;
})();
