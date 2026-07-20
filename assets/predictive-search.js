class PredictiveSearch extends HTMLElement {
  constructor() {
    super();
    this.input = this.querySelector('input[type="search"]');
    this.resultsContainer = this.querySelector('.predictive-search-results');
    this.closeButtons = this.querySelectorAll('[data-action="close-search"]');
    this.debounceTimer = null;
  }

  connectedCallback() {
    if (this.input) {
      this.input.addEventListener('input', this.onInput.bind(this));
    }

    this.closeButtons.forEach((btn) => btn.addEventListener('click', () => this.close()));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.classList.contains('is-active')) {
        this.close();
      }
    });
  }

  onInput() {
    const query = this.input.value.trim();
    clearTimeout(this.debounceTimer);

    if (!query.length) {
      if (this.resultsContainer) this.resultsContainer.innerHTML = '';
      return;
    }

    this.debounceTimer = setTimeout(() => this.fetchResults(query), 250);
  }

  fetchResults(query) {
    fetch(`/search/suggest.json?q=${encodeURIComponent(query)}&resources[type]=product,collection,article&resources[limit]=6`)
      .then((res) => res.json())
      .then((data) => {
        const products = data.resources.results.products || [];
        this.renderResults(products, query);
      })
      .catch((err) => console.error('Error fetching search suggestions:', err));
  }

  renderResults(products, query) {
    if (!this.resultsContainer) return;

    if (!products.length) {
      this.resultsContainer.innerHTML = `<div class="search-no-results">No results found for "${query}"</div>`;
      return;
    }

    let html = '<div class="predictive-search-grid" data-animate="stagger-children" data-animate-state="visible">';
    products.forEach((product) => {
      html += `
        <a href="${product.url}" class="predictive-search-item">
          ${product.image ? `<img src="${product.image}" alt="${product.title}" loading="lazy" width="80" height="80">` : ''}
          <div class="search-item-info">
            <span class="search-item-title">${product.title}</span>
            <span class="search-item-price">$${(product.price / 100).toFixed(2)}</span>
          </div>
        </a>
      `;
    });
    html += '</div>';

    this.resultsContainer.innerHTML = html;
  }

  open() {
    this.classList.add('is-active');
    document.body.style.overflow = 'hidden';
    if (this.input) this.input.focus();
  }

  close() {
    this.classList.remove('is-active');
    document.body.style.overflow = '';
  }
}

customElements.define('predictive-search', PredictiveSearch);

document.addEventListener('click', (e) => {
  const trigger = e.target.closest('[data-action="open-search"]');
  if (trigger) {
    e.preventDefault();
    const searchModal = document.querySelector('predictive-search');
    if (searchModal) searchModal.open();
  }
});
