class CountUpNumber extends HTMLElement {
  constructor() {
    super();
    this.targetNumber = parseInt(this.getAttribute('data-target-number')) || 0;
    this.duration = parseInt(this.getAttribute('data-duration')) || 1500;
    this.suffix = this.getAttribute('data-suffix') || '';
    this.prefix = this.getAttribute('data-prefix') || '';
    this.valueEl = this.querySelector('.count-value') || this;
    this.started = false;
  }

  startCount() {
    if (this.started) return;
    this.started = true;

    const startTime = performance.now();
    const startVal = 0;
    const endVal = this.targetNumber;

    const update = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / this.duration, 1);
      // Ease out expo
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const currentVal = Math.floor(startVal + (endVal - startVal) * easeProgress);

      this.valueEl.textContent = `${this.prefix}${currentVal.toLocaleString()}${this.suffix}`;

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    };

    requestAnimationFrame(update);
  }
}

customElements.define('count-up-number', CountUpNumber);
