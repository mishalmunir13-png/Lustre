class StickyHeader extends HTMLElement {
  constructor() {
    super();
    this.header = this.querySelector('.header-wrapper') || this;
    this.currentScrollTop = 0;
    this.preventReveal = false;
  }

  connectedCallback() {
    this.onScrollHandler = this.onScroll.bind(this);
    window.addEventListener('scroll', this.onScrollHandler, { passive: true });
  }

  disconnectedCallback() {
    window.removeEventListener('scroll', this.onScrollHandler);
  }

  onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;

    if (scrollTop > this.currentScrollTop && scrollTop > 120) {
      if (!this.preventReveal) {
        requestAnimationFrame(() => {
          this.header.classList.add('header-hidden');
          this.header.classList.remove('header-visible');
        });
      }
    } else if (scrollTop < this.currentScrollTop || scrollTop <= 120) {
      requestAnimationFrame(() => {
        this.header.classList.remove('header-hidden');
        this.header.classList.add('header-visible');
      });
    }

    this.currentScrollTop = scrollTop;
  }
}

customElements.define('sticky-header', StickyHeader);
