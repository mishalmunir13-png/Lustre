class BundleBuilder extends HTMLElement {
  constructor() {
    super();
    this.addBundleBtn = this.querySelector('[data-action="add-bundle"]');
    this.priceElement = this.querySelector('[data-bundle-total-price]');
  }

  connectedCallback() {
    if (!this.addBundleBtn) return;
    this.addBundleBtn.addEventListener('click', this.addSetToCart.bind(this));
    this.addEventListener('change', this.recalculateTotal.bind(this));
  }

  recalculateTotal() {
    const activeItems = Array.from(this.querySelectorAll('.bundle-item-checkbox:checked'));
    let totalCents = 0;

    activeItems.forEach((checkbox) => {
      const price = parseInt(checkbox.getAttribute('data-price-cents')) || 0;
      totalCents += price;
    });

    if (this.priceElement) {
      this.priceElement.textContent = '$' + (totalCents / 100).toFixed(2);
    }
  }

  addSetToCart() {
    const activeCheckboxes = Array.from(this.querySelectorAll('.bundle-item-checkbox:checked'));
    if (!activeCheckboxes.length) return;

    const items = activeCheckboxes.map((cb) => ({
      id: parseInt(cb.getAttribute('data-variant-id')),
      quantity: 1
    }));

    this.addBundleBtn.classList.add('is-success');

    fetch('/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ items: items })
    })
      .then((res) => res.json())
      .then(() => {
        setTimeout(() => {
          this.addBundleBtn.classList.remove('is-success');
        }, 1500);

        const drawer = document.querySelector('cart-drawer');
        if (drawer) {
          drawer.refreshCart();
          drawer.open();
        }
      })
      .catch((err) => {
        console.error('Error adding bundle set:', err);
        this.addBundleBtn.classList.remove('is-success');
      });
  }
}

customElements.define('bundle-builder', BundleBuilder);
