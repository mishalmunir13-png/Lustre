class CartDrawer extends HTMLElement {
  constructor() {
    super();
    this.overlay = this.querySelector('.cart-drawer-overlay');
    this.container = this.querySelector('.cart-drawer-container');
    this.closeButtons = this.querySelectorAll('[data-action="close-cart"]');
    this.threshold = parseFloat(this.getAttribute('data-shipping-threshold')) || 0;
  }

  connectedCallback() {
    this.closeButtons.forEach((btn) => btn.addEventListener('click', () => this.close()));
    if (this.overlay) this.overlay.addEventListener('click', () => this.close());
    this.bindEvents();
  }

  bindEvents() {
    this.addEventListener('click', (e) => {
      const qtyBtn = e.target.closest('[data-cart-quantity-change]');
      if (qtyBtn) {
        const line = qtyBtn.getAttribute('data-line');
        const change = parseInt(qtyBtn.getAttribute('data-cart-quantity-change'));
        const input = this.querySelector(`input[data-line="${line}"]`);
        if (input) {
          const currentQty = parseInt(input.value) || 0;
          this.updateQuantity(line, Math.max(0, currentQty + change));
        }
      }

      const removeBtn = e.target.closest('[data-cart-remove]');
      if (removeBtn) {
        const line = removeBtn.getAttribute('data-line');
        const lineItem = removeBtn.closest('.cart-drawer-item');
        if (lineItem) {
          lineItem.style.height = `${lineItem.offsetHeight}px`;
          requestAnimationFrame(() => {
            lineItem.style.transition = 'all 0.3s var(--global-easing)';
            lineItem.style.opacity = '0';
            lineItem.style.height = '0px';
            lineItem.style.paddingTop = '0px';
            lineItem.style.paddingBottom = '0px';
          });
          setTimeout(() => this.updateQuantity(line, 0), 300);
        } else {
          this.updateQuantity(line, 0);
        }
      }
    });

    const noteInput = this.querySelector('[name="note"]');
    if (noteInput) {
      noteInput.addEventListener('change', () => {
        fetch('/cart/update.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ note: noteInput.value })
        });
      });
    }
  }

  open() {
    this.classList.add('is-active');
    document.body.style.overflow = 'hidden';
    this.updateShippingProgress();
  }

  close() {
    this.classList.remove('is-active');
    document.body.style.overflow = '';
  }

  updateQuantity(line, quantity) {
    fetch('/cart/change.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ line: parseInt(line), quantity: parseInt(quantity) })
    })
      .then((res) => res.json())
      .then(() => this.refreshCart())
      .catch((err) => console.error('Error updating cart:', err));
  }

  refreshCart() {
    fetch(`${window.location.pathname}?sections=cart-drawer-content,header`)
      .then((res) => res.json())
      .then((sections) => {
        if (sections['cart-drawer-content']) {
          const contentEl = this.querySelector('.cart-drawer-content-inner');
          if (contentEl) contentEl.innerHTML = sections['cart-drawer-content'];
        }
        if (sections['header']) {
          const headerEl = document.querySelector('sticky-header');
          if (headerEl) {
            const parser = new DOMParser();
            const doc = parser.parseFromString(sections['header'], 'text/html');
            const newBubble = doc.querySelector('.cart-count-bubble');
            const oldBubble = headerEl.querySelector('.cart-count-bubble');
            if (newBubble && oldBubble) oldBubble.replaceWith(newBubble);
          }
        }
        this.updateShippingProgress();
      });
  }

  updateShippingProgress() {
    const subtotalEl = this.querySelector('[data-cart-subtotal]');
    const barEl = this.querySelector('.free-shipping-progress-fill');
    const textEl = this.querySelector('[data-shipping-text]');

    if (!subtotalEl || !barEl || !this.threshold) return;

    const subtotal = parseFloat(subtotalEl.getAttribute('data-cart-subtotal')) / 100 || 0;
    const progress = Math.min(1, subtotal / this.threshold);

    barEl.style.transform = `scaleX(${progress})`;

    if (textEl) {
      if (subtotal >= this.threshold) {
        textEl.innerHTML = 'Congratulations! You unlocked Free Shipping!';
      } else {
        const remaining = (this.threshold - subtotal).toFixed(2);
        textEl.innerHTML = `Add <strong>$${remaining}</strong> more for Free Shipping`;
      }
    }
  }
}

customElements.define('cart-drawer', CartDrawer);

// Global trigger listener
document.addEventListener('click', (e) => {
  const trigger = e.target.closest('[data-action="open-cart"]');
  if (trigger) {
    e.preventDefault();
    const drawer = document.querySelector('cart-drawer');
    if (drawer) drawer.open();
  }
});
