class TestimonialsCarousel extends HTMLElement {
  constructor() {
    super();
    this.slides = this.querySelectorAll('.testimonial-slide');
    this.prevBtn = this.querySelector('[data-action="prev-slide"]');
    this.nextBtn = this.querySelector('[data-action="next-slide"]');
    this.dots = this.querySelectorAll('.carousel-dot');
    this.currentIndex = 0;
    this.autoPlay = this.getAttribute('data-autoplay') === 'true';
    this.interval = parseInt(this.getAttribute('data-interval')) || 5000;
  }

  connectedCallback() {
    if (!this.slides.length) return;

    if (this.prevBtn) this.prevBtn.addEventListener('click', () => this.prev());
    if (this.nextBtn) this.nextBtn.addEventListener('click', () => this.next());
    
    this.dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => this.goToSlide(idx));
    });

    this.bindTouch();

    if (this.autoPlay) {
      this.startTimer();
      this.addEventListener('mouseenter', () => this.stopTimer());
      this.addEventListener('mouseleave', () => this.startTimer());
    }
  }

  goToSlide(index) {
    this.slides[this.currentIndex].classList.remove('is-active');
    if (this.dots[this.currentIndex]) this.dots[this.currentIndex].classList.remove('is-active');

    this.currentIndex = (index + this.slides.length) % this.slides.length;

    this.slides[this.currentIndex].classList.add('is-active');
    if (this.dots[this.currentIndex]) this.dots[this.currentIndex].classList.add('is-active');
  }

  next() {
    this.goToSlide(this.currentIndex + 1);
  }

  prev() {
    this.goToSlide(this.currentIndex - 1);
  }

  startTimer() {
    this.timer = setInterval(() => this.next(), this.interval);
  }

  stopTimer() {
    if (this.timer) clearInterval(this.timer);
  }

  bindTouch() {
    let startX = 0;

    this.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
    }, { passive: true });

    this.addEventListener('touchend', (e) => {
      const endX = e.changedTouches[0].clientX;
      const diff = startX - endX;

      if (Math.abs(diff) > 40) {
        if (diff > 0) this.next();
        else this.prev();
      }
    }, { passive: true });
  }
}

customElements.define('testimonials-carousel', TestimonialsCarousel);
