class ProductGallery extends HTMLElement {
  constructor() {
    super();
    this.mainMediaWrapper = this.querySelector('.gallery-main-media');
    this.thumbnails = this.querySelectorAll('.gallery-thumb');
    this.zoomContainer = this.querySelector('.gallery-zoom-container');
  }

  connectedCallback() {
    this.thumbnails.forEach((thumb) => {
      thumb.addEventListener('click', (e) => {
        e.preventDefault();
        const mediaId = thumb.getAttribute('data-media-id');
        this.setActiveMedia(mediaId);
      });
    });

    if (this.zoomContainer && window.matchMedia('(hover: hover)').matches) {
      this.initHoverZoom();
    }
  }

  setActiveMedia(mediaId) {
    const activeMedia = this.querySelector(`.gallery-media-item[data-media-id="${mediaId}"]`);
    if (!activeMedia) return;

    this.querySelectorAll('.gallery-media-item').forEach((item) => {
      item.classList.remove('is-active');
      item.style.opacity = '0';
    });

    this.thumbnails.forEach((thumb) => {
      thumb.classList.toggle('is-active', thumb.getAttribute('data-media-id') === mediaId);
    });

    activeMedia.classList.add('is-active');
    requestAnimationFrame(() => {
      activeMedia.style.transition = 'opacity 0.35s ease';
      activeMedia.style.opacity = '1';
    });
  }

  initHoverZoom() {
    const zoomImage = this.zoomContainer.querySelector('img');
    if (!zoomImage) return;

    let ticking = false;

    this.zoomContainer.addEventListener('mousemove', (e) => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const rect = this.zoomContainer.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;

          zoomImage.style.transformOrigin = `${x}% ${y}%`;
          zoomImage.style.transform = 'scale(1.6)';
          ticking = false;
        });
        ticking = true;
      }
    });

    this.zoomContainer.addEventListener('mouseleave', () => {
      zoomImage.style.transform = 'scale(1)';
    });
  }
}

customElements.define('product-gallery', ProductGallery);
