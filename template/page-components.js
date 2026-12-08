(() => {
  const templateURL = new URL('.', document.currentScript.src);

  // Light DOM preserves the shared styles and MathJax processing.
  class TitlePage extends HTMLElement {
    connectedCallback() {
      this.classList.add('slide', 'title-slide');
      this.setAttribute('role', 'region');
      if (this.querySelector(':scope > footer')) return;

      const footer = document.createElement('footer');
      const institution = document.createElement('span');
      institution.textContent = this.getAttribute('institution') || 'University of Bologna';
      const number = document.createElement('span');
      number.textContent = this.getAttribute('page') || '01';
      footer.append(institution, number);
      this.append(footer);
    }
  }

  class ContentPage extends HTMLElement {
    connectedCallback() {
      this.classList.add('slide');
      this.setAttribute('role', 'region');
      if (this.querySelector(':scope > .slide-footer')) return;

      const brand = document.createElement('a');
      brand.href = new URL('../', templateURL).href;
      brand.setAttribute('aria-label', 'Return to the presentation archive');
      brand.className = 'unibo-signature';

      const logo = document.createElement('img');
      logo.src = new URL('slide-logo.png', templateURL).href;
      logo.alt = '';

      const label = document.createElement('span');
      label.textContent = 'ALMA MATER STUDIORUM - UNIVERSITÀ DI BOLOGNA';
      brand.append(logo, label);

      const title = document.createElement('span');
      title.className = 'footer-presentation-title';
      title.textContent = this.getAttribute('presentation-title') || document.title;

      const page = document.createElement('span');
      page.className = 'footer-page-number';
      page.textContent = this.getAttribute('page') || '';

      const row = document.createElement('div');
      row.className = 'slide-footer';
      row.append(brand, title, page);
      this.append(row);
    }

    set pageNumber(value) {
      this.querySelector('.footer-page-number').textContent = value;
    }
  }

  class EmbeddedPage extends HTMLElement {
    connectedCallback() {
      this.classList.add('secondary-slide');
      if (this.querySelector(':scope > .secondary-close')) return;
      this.hidden = true;

      const background = this.getAttribute('background');
      if (background && CSS.supports('color', background)) {
        this.style.setProperty('--secondary-background', background);
      }

      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'secondary-close';
      close.textContent = '×';
      close.setAttribute('aria-label', 'Close supplementary slides');
      close.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('embedded-close', { bubbles: true }));
      });

      const number = document.createElement('span');
      number.className = 'secondary-page-number';
      this.append(close, number);
    }

    set pageNumber(value) {
      this.querySelector('.secondary-page-number').textContent = value;
    }
  }

  customElements.define('title-page', TitlePage);
  customElements.define('content-page', ContentPage);
  customElements.define('embedded-page', EmbeddedPage);
})();
