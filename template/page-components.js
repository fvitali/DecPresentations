(() => {
  const templateURL = new URL('.', document.currentScript.src);

  // Only structural and behavioral elements need custom registration.
  class EmbeddedSequence extends HTMLElement {
    connectedCallback() {
      this.classList.add('secondary-sequence');
    }
  }

  customElements.define('embedded-sequence', EmbeddedSequence);

  // A process follows an eight-direction path on a grid.
  class ProcessNode extends HTMLElement {
    connectedCallback() {
      this.classList.add('diagram-node');
      const empty = !this.textContent.trim() && !this.children.length;
      this.toggleAttribute('data-empty', empty);
      if (empty) {
        this.setAttribute('aria-hidden', 'true');
        this.removeAttribute('role');
      } else {
        this.removeAttribute('aria-hidden');
        this.setAttribute('role', 'group');
      }
    }
  }

  class ProcessDiagram extends HTMLElement {
    connectedCallback() {
      this.classList.add('process-diagram');
      if (this.hasAttribute('data-initialized')) return;
      this.setAttribute('data-initialized', '');
      const nodes = [...this.querySelectorAll(':scope > p-node')];
      if (!nodes.length) return;

      const directions = {
        N:  [0, -1, '↑'],
        NE: [1, -1, '↗'],
        E:  [1, 0, '→'],
        SE: [1, 1, '↘'],
        S:  [0, 1, '↓'],
        SW: [-1, 1, '↙'],
        W:  [-1, 0, '←'],
        NW: [-1, -1, '↖']
      };

      let x = 0;
      let y = 0;
      const placements = [];
      const occupied = new Set();

      nodes.forEach((node, i) => {
        const key = x + ',' + y;
        if (occupied.has(key)) {
          console.warn('Process diagram revisits a grid position:', key);
        }
        occupied.add(key);
        placements.push({ element: node, x, y });
        const name = (node.getAttribute('arrow') || '').toUpperCase();
        const direction = directions[name];
        const [dx, dy] = direction || directions.E;

        if (direction) {
          const arrow = document.createElement('span');
          arrow.className = 'diagram-arrow';
          arrow.textContent = direction[2];
          arrow.setAttribute('aria-label', name);
          if (nodes[i + 1]?.classList.contains('step') || node.classList.contains('step')) {
            arrow.classList.add('step');
          }
          node.after(arrow);
          placements.push({ element: arrow, x: x + dx, y: y + dy });
        }
        x += 2 * dx;
        y += 2 * dy;
      });

      const minX = Math.min(...placements.map(p => p.x));
      const maxX = Math.max(...placements.map(p => p.x));
      const minY = Math.min(...placements.map(p => p.y));
      const maxY = Math.max(...placements.map(p => p.y));
      const columns = [];
      const rows = [];
      for (let i = minX; i <= maxX; i++) columns.push(i % 2 === 0 ? 'minmax(0, 1fr)' : 'max-content');
      for (let i = minY; i <= maxY; i++) rows.push(i % 2 === 0 ? 'auto' : 'max-content');
      this.style.gridTemplateColumns = columns.join(' ');
      this.style.gridTemplateRows = rows.join(' ');
      for (const placement of placements) {
        placement.element.style.gridColumn = String(placement.x - minX + 1);
        placement.element.style.gridRow = String(placement.y - minY + 1);
      }
    }
  }

  customElements.define('p-node', ProcessNode);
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
  customElements.define('presentation-deck', PresentationDeck);
})();
