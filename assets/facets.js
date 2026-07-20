class FacetFilters extends HTMLElement {
  constructor() {
    super();
    this.form = this.querySelector('form');
  }

  connectedCallback() {
    if (!this.form) return;
    this.form.addEventListener('change', this.onFilterChange.bind(this));
  }

  onFilterChange() {
    const formData = new FormData(this.form);
    const searchParams = new URLSearchParams(formData).toString();
    const url = `${window.location.pathname}?${searchParams}`;

    this.renderPage(url);
  }

  renderPage(url) {
    const grid = document.querySelector('#product-grid');
    if (grid) grid.style.opacity = '0.4';

    fetch(url)
      .then((res) => res.text())
      .then((htmlText) => {
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlText, 'text/html');

        const newGrid = doc.querySelector('#product-grid');
        const oldGrid = document.querySelector('#product-grid');
        if (newGrid && oldGrid) {
          oldGrid.innerHTML = newGrid.innerHTML;
          oldGrid.style.opacity = '1';

          // Re-trigger reveal animation
          oldGrid.setAttribute('data-animate-state', 'visible');
        }

        const newFacets = doc.querySelector('facet-filters');
        if (newFacets) this.innerHTML = newFacets.innerHTML;

        window.history.replaceState({ path: url }, '', url);
      })
      .catch((err) => {
        console.error('Error filtering products:', err);
        if (grid) grid.style.opacity = '1';
      });
  }
}

customElements.define('facet-filters', FacetFilters);
