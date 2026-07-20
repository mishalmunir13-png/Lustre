class BeforeAfterSlider extends HTMLElement {
  constructor() {
    super();
    this.container = this.querySelector('.before-after-container');
    this.handle = this.querySelector('.before-after-handle');
    this.afterImageWrapper = this.querySelector('.before-after-overlay');
    this.isDragging = false;
    this.hasInteracted = false;
  }

  connectedCallback() {
    if (!this.container || !this.handle || !this.afterImageWrapper) return;

    this.bindEvents();
    this.initIdleNudge();
  }

  bindEvents() {
    const startDrag = (e) => {
      this.isDragging = true;
      this.hasInteracted = true;
      this.handle.classList.remove('nudge-animation');
      this.updatePosition(e);
    };

    const stopDrag = () => {
      this.isDragging = false;
    };

    const moveDrag = (e) => {
      if (!this.isDragging) return;
      this.updatePosition(e);
    };

    this.handle.addEventListener('mousedown', startDrag);
    window.addEventListener('mouseup', stopDrag);
    window.addEventListener('mousemove', moveDrag);

    this.handle.addEventListener('touchstart', startDrag, { passive: true });
    window.addEventListener('touchend', stopDrag);
    window.addEventListener('touchmove', moveDrag, { passive: true });
  }

  updatePosition(e) {
    const rect = this.container.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const offset = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percentage = (offset / rect.width) * 100;

    requestAnimationFrame(() => {
      this.handle.style.left = `${percentage}%`;
      this.afterImageWrapper.style.clipPath = `inset(0 0 0 ${percentage}%)`;
    });
  }

  initIdleNudge() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !this.hasInteracted) {
          this.handle.classList.add('nudge-animation');
          observer.unobserve(this);
        }
      });
    }, { threshold: 0.3 });

    observer.observe(this);
  }
}

customElements.define('before-after-slider', BeforeAfterSlider);
