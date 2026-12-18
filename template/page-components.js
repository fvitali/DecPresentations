(() => {
  const templateURL = new URL('.', document.currentScript.src);

  // Only structural and behavioral elements need custom registration.
  class EmbeddedSequence extends HTMLElement {
    connectedCallback() {
      this.classList.add('secondary-sequence');
    }
  }

  customElements.define('embedded-sequence', EmbeddedSequence);

  // Explicit rows and cells determine the grid; arrows are independent of layout.
  class ProcessCell extends HTMLElement {
    connectedCallback() {
      this.classList.add('diagram-node');
      const empty = !this.textContent.trim() && !this.children.length;
      this.toggleAttribute('data-empty', empty);
      if (empty) this.setAttribute('aria-hidden', 'true');
      else this.setAttribute('role', 'group');
    }
  }

  class ProcessRow extends HTMLElement {}

  class ProcessDiagram extends HTMLElement {
    connectedCallback() {
      this.classList.add('process-diagram');
      if (this.hasAttribute('data-initialized')) return;
      this.setAttribute('data-initialized', '');
      const rows = [...this.querySelectorAll(':scope > p-row')];
      const cells = rows.map(row => [...row.querySelectorAll(':scope > p-cell')]);
      const minimum = Math.max(1, ...cells.map(row => row.length));
      const requested = Number(this.getAttribute('columns'));
      const columns = Number.isSafeInteger(requested) && requested > 0
        ? Math.max(requested, minimum) : minimum;
      if (requested > 0 && requested < minimum) console.warn('p-diagram: columns increased to fit the longest row.');
      const directions = {
        N: [0,-1,'↑'], NE: [1,-1,'↗'], E: [1,0,'→'], SE: [1,1,'↘'],
        S: [0,1,'↓'], SW: [-1,1,'↙'], W: [-1,0,'←'], NW: [-1,-1,'↖']
      };
      this.style.gridTemplateColumns = Array.from({length: 2 * columns + 1}, (_, i) =>
        i % 2 ? 'minmax(0,1fr)' : 'max-content').join(' ');
      this.style.gridTemplateRows = Array.from({length: 2 * rows.length + 1}, (_, i) =>
        i % 2 ? 'auto' : 'max-content').join(' ');
      cells.forEach((row, y) => row.forEach((cell, x) => {
        cell.style.gridColumn = String(2 * x + 2);
        cell.style.gridRow = String(2 * y + 2);
        const direction = directions[(cell.getAttribute('arrow') || '').toUpperCase()];
        if (!direction) return;
        const [dx,dy,glyph] = direction;
        const arrow = document.createElement('span');
        arrow.className = 'diagram-arrow';
        arrow.textContent = glyph;
        arrow.setAttribute('aria-hidden', 'true');
        arrow.style.gridColumn = String(2 * x + 2 + dx);
        arrow.style.gridRow = String(2 * y + 2 + dy);
        const target = cells[y + dy]?.[x + dx];
        if (target?.classList.contains('step') || cell.classList.contains('step')) arrow.classList.add('step');
        cell.after(arrow);
      }));
    }
  }

  customElements.define('p-cell', ProcessCell);
  customElements.define('p-row', ProcessRow);
  customElements.define('p-diagram', ProcessDiagram);

  class PresentationDeck extends HTMLElement {
    connectedCallback() {
      if (this.querySelector(':scope > .presentation-frame')) return;
      this.classList.add('presentation-viewport');
      this.setAttribute('role', 'main');

      const frame = document.createElement('div');
      frame.className = 'presentation-frame';
      const deck = document.createElement('div');
      deck.className = 'slide-deck';

      // Pages marked .hide stay in the source but leave the presentation:
      // no place in the sequence, no click, no outline entry, no page number.
      this.querySelectorAll('title-page.hide, content-page.hide, embedded-page.hide')
        .forEach(page => page.remove());

      // Move authored pages into the internal stage, preserving their order.
      deck.append(...this.childNodes);
      // Shared title rules remain outside slide fades, like the moving seal.
      const rules = document.createElement('div');
      rules.className = 'deck-rules';
      rules.setAttribute('aria-hidden', 'true');
      deck.append(rules);

      // One shared moving logo, independent of slide fades and translations.
      const movingLogo = document.createElement('a');
      movingLogo.className = 'deck-logo';
      movingLogo.href = new URL('../', templateURL).href;
      movingLogo.setAttribute('aria-label', 'Return to the presentation archive');
      for (const [file, cls] of [['slide-logo-inverted.png', 'logo-small'], ['title-logo.png', 'logo-large']]) {
        const image = document.createElement('img');
        image.src = new URL(file, templateURL).href;
        image.className = cls;
        image.alt = '';
        movingLogo.append(image);
      }
      deck.append(movingLogo);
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

  // Identical institutional signature on title and content pages.
  function addFooter(slide, numbered) {
    if (slide.querySelector(':scope > .slide-footer')) return;
    const brand = document.createElement('a');
    brand.href = new URL('../', templateURL).href;
    brand.setAttribute('aria-label', 'Return to the presentation archive');
    brand.className = 'unibo-signature';
    const logo = document.createElement('img');
    logo.src = new URL('slide-logo-inverted.png', templateURL).href;
    logo.alt = '';
    const label = document.createElement('span');
    label.textContent = 'ALMA MATER STUDIORUM - UNIVERSITÀ DI BOLOGNA';
    brand.append(logo, label);
    const title = document.createElement('span');
    title.className = 'footer-presentation-title';
    const page = document.createElement('span');
    page.className = 'footer-page-number';
    if (numbered) {
      title.textContent = slide.getAttribute('title') || document.title;
      page.textContent = slide.getAttribute('page') || '';
    }
    const row = document.createElement('div');
    row.className = 'slide-footer';
    row.append(brand, title, page);
    slide.append(row);
  }

  // Light DOM preserves the shared styles and MathJax processing.
  class TitlePage extends HTMLElement {
    connectedCallback() {
      this.classList.add('slide', 'title-slide');
      this.setAttribute('role', 'region');
      addFooter(this, false);
    }
  }

  class ContentPage extends HTMLElement {
    connectedCallback() {
      this.classList.add('slide');
      this.setAttribute('role', 'region');
      addFooter(this, true);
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
  customElements.define('presentation-deck', PresentationDeck);
})();
