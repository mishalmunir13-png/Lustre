class StickyATC extends HTMLElement {
  constructor() {
    super();
    this.mainATC = document.querySelector('product-form [name="add"]');
  }

  connectedCallback() {
    if (!this.mainATC) return;

    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            this.classList.remove('is-visible');
          } else {
            this.classList.add('is-visible');
          }
        });
      },
      { threshold: 0 }
    );

    this.observer.observe(this.mainATC);

    const button = this.querySelector('.sticky-atc-submit');
    if (button) {
      button.addEventListener('click', () => {
        if (this.mainATC) this.mainATC.click();
      });
    }
  }

  disconnectedCallback() {
    if (this.observer) this.observer.disconnect();
  }
}

customElements.define('sticky-atc', StickyATC);
