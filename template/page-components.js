(() => {
  const templateURL = new URL('.', document.currentScript.src);

  // Named elements preserve readable source markup and native HTML semantics.
  function definePart(name, className, role) {
    customElements.define(name, class extends HTMLElement {
      connectedCallback() {
        if (className) this.classList.add(className);
        if (role) this.setAttribute('role', role);
        if (this.hasAttribute('reveal')) this.classList.add('reveal-step');
        if (this.hasAttribute('accent')) this.classList.add('accent-border');
      }
    });
  }

  definePart('page-title', null, 'heading');
  definePart('page-subtitle', 'presentation-subtitle');
  definePart('page-lead', 'lead-paragraph');
  definePart('page-body', null);
  definePart('page-note', 'explanatory-note');
  definePart('page-quotation', 'display-quotation');
  definePart('column-grid', 'two-column-grid');
  definePart('page-card', 'content-card', 'article');
  definePart('process-diagram', 'process-diagram');
  definePart('diagram-node', 'diagram-node');
  definePart('diagram-arrow', 'diagram-arrow');
  definePart('sticky-note', 'sticky-note');
  definePart('math-display', 'math-display');
  definePart('math-inline', 'math-inline');
  definePart('embedded-sequence', 'secondary-sequence');

  class PresentationDeck extends HTMLElement {
    connectedCallback() {
      if (this.querySelector(':scope > .presentation-frame')) return;
      this.classList.add('presentation-viewport');
      this.setAttribute('role', 'main');

      const frame = document.createElement('div');
      frame.className = 'presentation-frame';
      const deck = document.createElement('div');
      deck.className = 'slide-deck';

      // Move authored pages into the internal stage, preserving their order.
      deck.append(...this.childNodes);
      frame.append(deck);
      this.append(frame);

      const controls = document.createElement('nav');
      controls.className = 'navigation-controls';
      controls.setAttribute('aria-label', 'Presentation controls');

      function button(id, text, label) {
        const element = document.createElement('button');
        element.type = 'button';
        element.id = id;
        element.textContent = text;
        element.setAttribute('aria-label', label);
        return element;
      }

      const count = document.createElement('span');
      count.id = 'count';
      count.className = 'navigation-counter';
      count.setAttribute('aria-live', 'polite');

      controls.append(
        button('prev', '←', 'Previous'),
        count,
        button('next', '→', 'Next'),
        button('full', 'Fullscreen', 'Fullscreen')
      );

      this.append(controls);
    }
  }

  // Light DOM preserves the shared styles and MathJax processing.
  class TitlePage extends HTMLElement {
    connectedCallback() {
      this.classList.add('slide', 'title-slide');
      this.setAttribute('role', 'region');
      this.querySelector('page-title')?.setAttribute('aria-level', '1');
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
      this.querySelector('page-title')?.setAttribute('aria-level', '2');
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
      this.querySelector('page-title')?.setAttribute('aria-level', '2');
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
  customElements.define('presentation-deck', PresentationDeck);
})();
