class ProductForm extends HTMLElement {
  constructor() {
    super();
    this.form = this.querySelector('form');
    this.atcButton = this.querySelector('[name="add"]');
    this.variantData = JSON.parse(this.querySelector('[type="application/json"][data-product-variants]')?.textContent || '[]');
  }

  connectedCallback() {
    if (!this.form) return;
    this.form.addEventListener('submit', this.onSubmit.bind(this));
    this.addEventListener('change', this.onOptionChange.bind(this));
  }

  onOptionChange(e) {
    const selectedOptions = Array.from(this.querySelectorAll('input[type="radio"]:checked, select'))
      .map((element) => element.value);

    const matchingVariant = this.variantData.find((variant) => {
      return !variant.options.some((option, index) => selectedOptions[index] !== option);
    });

    if (matchingVariant) {
      this.updateVariantId(matchingVariant.id);
      this.updatePrice(matchingVariant);
      this.updateATCButton(matchingVariant);
      this.updateMedia(matchingVariant);
      
      const newUrl = `${window.location.pathname}?variant=${matchingVariant.id}`;
      window.history.replaceState({ path: newUrl }, '', newUrl);
    }
  }

  updateVariantId(id) {
    const idInput = this.form.querySelector('[name="id"]');
    if (idInput) idInput.value = id;
  }

  updatePrice(variant) {
    const priceEl = document.querySelector('[data-product-price]');
    if (!priceEl) return;

    let priceHtml = `<span class="price-item">${this.formatMoney(variant.price)}</span>`;
    if (variant.compare_at_price && variant.compare_at_price > variant.price) {
      priceHtml = `<span class="price-item price-sale">${this.formatMoney(variant.price)}</span>
                   <span class="price-item price-compare">${this.formatMoney(variant.compare_at_price)}</span>`;
    }
    priceEl.innerHTML = priceHtml;
  }

  updateATCButton(variant) {
    if (!this.atcButton) return;
    const btnText = this.atcButton.querySelector('.btn-atc-text');

    if (!variant.available) {
      this.atcButton.disabled = true;
      if (btnText) btnText.textContent = 'Sold Out';
    } else {
      this.atcButton.disabled = false;
      if (btnText) btnText.textContent = 'Add to Cart';
    }
  }

  updateMedia(variant) {
    if (!variant.featured_media) return;
    const gallery = document.querySelector('product-gallery');
    if (gallery && typeof gallery.setActiveMedia === 'function') {
      gallery.setActiveMedia(variant.featured_media.id);
    }
  }

  onSubmit(e) {
    e.preventDefault();
    if (!this.atcButton || this.atcButton.disabled) return;

    const formData = new FormData(this.form);
    
    // Add success morph state
    this.atcButton.classList.add('is-success');

    fetch('/cart/add.js', {
      method: 'POST',
      body: formData,
      headers: { 'Accept': 'application/json' }
    })
      .then((res) => res.json())
      .then(() => {
        setTimeout(() => {
          this.atcButton.classList.remove('is-success');
        }, 1500);

        const drawer = document.querySelector('cart-drawer');
        if (drawer) {
          drawer.refreshCart();
          drawer.open();
        }
      })
      .catch((err) => {
        console.error('Error adding to cart:', err);
        this.atcButton.classList.remove('is-success');
      });
  }

  formatMoney(cents) {
    return '$' + (cents / 100).toFixed(2);
  }
}

customElements.define('product-form', ProductForm);
