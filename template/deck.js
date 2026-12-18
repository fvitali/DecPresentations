(() => {
  // Every deck has a closing title page, even if the author omits it.
  const stage = document.querySelector('.slide-deck');
  const authoredSlides = [...stage.querySelectorAll(':scope > .slide')];
  let closing = authoredSlides[authoredSlides.length - 1];
  if (!closing?.matches('title-page') ||
      (!closing.hasAttribute('closing') &&
       closing.querySelector('h1')?.textContent.trim() !== 'Thank you. Questions?')) {
    closing = document.createElement('title-page');
    const heading = document.createElement('h1');
    heading.textContent = 'Thank you. Questions?';
    const lead = document.createElement('p');
    lead.className = 'lead';
    closing.append(heading, lead);
    const last = authoredSlides[authoredSlides.length - 1];
    if (last) last.after(closing);
    else stage.prepend(closing);
  }
  closing.setAttribute('closing', '');
  const slides = [...stage.querySelectorAll(':scope > .slide')];
  const root = document.documentElement;
  const count = document.querySelector('#count');

  // Determine math mode from the authored element. Accept bare TeX,
  // optional existing delimiters, and native MathML.
  for (const element of document.querySelectorAll('span.math, p.math, div.math, pre.math')) {
    const inline = element.localName === 'span';
    const nativeMath = element.querySelectorAll('math');
    if (nativeMath.length) {
      nativeMath.forEach(math => math.setAttribute('display', inline ? 'inline' : 'block'));
      continue;
    }

    let tex = element.textContent.trim();
    if ((tex.startsWith('\\(') && tex.endsWith('\\)')) ||
        (tex.startsWith('\\[') && tex.endsWith('\\]'))) {
      tex = tex.slice(2, -2).trim();
    } else if (tex.startsWith('$$') && tex.endsWith('$$')) {
      tex = tex.slice(2, -2).trim();
    } else if (tex.startsWith('$') && tex.endsWith('$')) {
      tex = tex.slice(1, -1).trim();
    }
    element.textContent = inline ? '\\(' + tex + '\\)' : '\\[' + tex + '\\]';
    element.classList.add('mathjax-process');
  }

  // Load the combined TeX/MathML renderer for mathematical presentations.
  window.MathJax = {
    options: { processHtmlClass: 'mathjax-process' },
    tex: {
      inlineMath: [['\\(', '\\)']],
      displayMath: [['\\[', '\\]']],
      processEscapes: true
    }
  };

  const mathRenderer = document.createElement('script');
  mathRenderer.src = 'https://cdn.jsdelivr.net/npm/mathjax@4/tex-mml-chtml.js';
  mathRenderer.async = true;
  mathRenderer.addEventListener('error', () => {
    console.error('MathJax could not be loaded.');
  });
  document.head.append(mathRenderer);

  // Number primary components that do not supply an explicit page label.
  slides.forEach((slide, position) => {
    if (slide.localName === 'content-page' && !slide.hasAttribute('page')) {
      slide.pageNumber = String(position + 1).padStart(2, '0');
    }
  });

  let index = 0;
  let step = 0;

  // Secondary sequences never enter the primary slide array.
  const sequences = [...document.querySelectorAll('.secondary-sequence')];
  let secondary = null;
  let secondaryIndex = 0;
  let opener = null;
  let overlayAnimation = null;
  let closingSecondary = false;

  function letterSuffix(number) {
    let result = '';
    for (let n = number + 1; n > 0; n = Math.floor((n - 1) / 26)) {
      result = String.fromCharCode(97 + (n - 1) % 26) + result;
    }
    return result;
  }

  for (const sequence of sequences) {
    sequence.hidden = true;
    sequence.setAttribute('role', 'dialog');
    sequence.setAttribute('aria-modal', 'true');
    sequence.setAttribute('aria-label', 'Supplementary slides');
    sequence.querySelectorAll('embedded-page').forEach(page => {
      page.hidden = true;
    });
    sequence.addEventListener('embedded-close', closeSecondary);
  }

  function secondaryPages() {
    return secondary ? [...secondary.querySelectorAll('.secondary-slide')] : [];
  }

  function primaryPageLabel() {
    const slide = slides[index];
    const label = slide.querySelector('.footer-page-number') ||
      slide.querySelector('footer span:last-child');
    return label?.textContent.trim() || String(index + 1).padStart(2, '0');
  }

  function showSecondary(destination) {
    const pages = secondaryPages();
    if (closingSecondary || destination < 0 || destination >= pages.length) return;
    secondaryIndex = destination;
    pages.forEach((page, j) => {
      page.hidden = j !== secondaryIndex;
      page.pageNumber = primaryPageLabel() + letterSuffix(j);
    });
    count.textContent = primaryPageLabel() + letterSuffix(secondaryIndex);
    updateSecondaryOutline();
    pages[secondaryIndex].querySelector('.secondary-close').focus({ preventScroll: true });
  }

  function openSecondary(sequence, link) {
    if (!sequence || !sequence.querySelector('.secondary-slide')) return;
    if (secondary) return;
    opener = link;
    secondary = sequence;
    secondary.hidden = false;
    slides[index].inert = true;
    slides[index].setAttribute('aria-hidden', 'true');
    showSecondary(0);
    animateSecondary(secondaryPages()[0], false);
  }

  // Morph the panel from the actual activating object's rectangle and back.
  // Rectangles are measured in screen coordinates, then converted to deck units.
  function animateSecondary(page, reverse) {
    if (!page || !opener || !page.animate ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return null;
    }
    overlayAnimation?.cancel();
    const source = opener.getBoundingClientRect();
    const target = page.getBoundingClientRect();
    const scale = target.width / page.offsetWidth;
    if (!scale || !target.height) return null;

    const collapsed = {
      transform: 'translate(' + (source.left - target.left) / scale + 'px, ' +
        (source.top - target.top) / scale + 'px) scale(' +
        Math.max(source.width / target.width, .01) + ', ' +
        Math.max(source.height / target.height, .01) + ')',
      opacity: .25
    };
    const expanded = { transform: 'none', opacity: 1 };

    overlayAnimation = page.animate(
      reverse ? [expanded, collapsed] : [collapsed, expanded],
      { duration: 650, easing: 'cubic-bezier(.22,.75,.22,1)', fill: 'both' }
    );
    return overlayAnimation;
  }

  function closeSecondary(event, immediate = false) {
    if (!secondary || (closingSecondary && !immediate)) return;
    closingSecondary = true;

    function finish() {
      if (!secondary) return;
      overlayAnimation?.cancel();
      overlayAnimation = null;
      secondary.hidden = true;
      secondary.querySelector(':scope > .slide-outline')?.remove();
      secondaryPages().forEach(page => { page.hidden = true; });
      secondary = null;
      closingSecondary = false;
      slides[index].inert = false;
      slides[index].setAttribute('aria-hidden', 'false');
      count.textContent = (index + 1) + ' / ' + slides.length;
      opener?.focus({ preventScroll: true });
      opener = null;
    }

    if (immediate) { finish(); return; }
    const animation = animateSecondary(secondaryPages()[secondaryIndex], true);
    if (animation) animation.finished.then(finish, () => {});
    else finish();
  }

  document.querySelectorAll('.secondary').forEach(link => {
    link.addEventListener('click', event => {
      const sequence = sequences.find(item => '#' + item.id === link.getAttribute('href'));
      if (!sequence) return;
      event.preventDefault();
      openSecondary(sequence, link);
    });
  });

  function fit() {
    root.style.setProperty('--scale', Math.min(innerWidth / 1600, innerHeight / 900));
  }

  // The outline lists the primary slides only, in their authored order.
  function outlineTitle(page, fallback) {
    return page.getAttribute('toc') ||
      page.querySelector(':scope > h1')?.textContent.trim() ||
      page.querySelector(':scope > h2')?.textContent.trim().replace(/^\d+\s*·\s*/, '') ||
      fallback;
  }

  const outlineEntries = [];
  slides.forEach((slide, primary) => {
    // Opening and closing title pages are omitted; intermediate title pages have no bullet.
    if (!slide.hasAttribute('closing') &&
        (primary !== 0 || !slide.classList.contains('title-slide'))) {
      outlineEntries.push({ primary, title: outlineTitle(slide, 'Slide ' + (primary + 1)),
        titlePage: slide.classList.contains('title-slide') });
    }
  });

  // Beside an open supplementary panel, the parent slide stays current.
  function makeOutline(primary) {
    const entries = outlineEntries;
    const active = entries.findIndex(entry => entry.primary === primary);
    const maxEntries = 20;
    const start = Math.max(0, Math.min(active - Math.floor(maxEntries / 2), entries.length - maxEntries));
    const visibleEntries = entries.slice(start, start + maxEntries);
    const current = active < 0 ? -1 : active - start;
    const outline = document.createElement('nav');
    outline.className = 'slide-outline';
    outline.setAttribute('aria-label', 'Presentation outline');
    const list = document.createElement('ol');
    visibleEntries.forEach((entry, i) => {
      const item = document.createElement('li');
      if (entry.titlePage) item.classList.add('outline-title');
      const distance = current < 0 ? maxEntries : Math.abs(i - current);
      const level = Math.min(distance, maxEntries - 1);
      item.style.setProperty('--outline-size', (18 - 14 * level / (maxEntries - 1)) + 'px');
      item.style.setProperty('--outline-opacity', Math.max(0, 0.7 * (1 - distance / maxEntries)));
      if (current >= 0 && distance === 0) item.setAttribute('aria-current', 'step');
      const link = document.createElement('a');
      link.href = '#' + (entry.primary + 1);
      link.textContent = entry.title;
      link.addEventListener('click', event => {
        event.preventDefault();
        if (secondary) closeSecondary(null, true);
        if (entry.primary !== index) show(entry.primary, entry.primary < index);
      });
      item.append(link);
      list.append(item);
    });
    outline.append(list);
    return outline;
  }
  slides.forEach((slide, current) => {
    if (!slide.classList.contains('title-slide')) slide.append(makeOutline(current));
  });
  // Wrap only authored content, after collecting the outline titles.
  // Leave the generated footer and outline outside the animated layer.
  slides.forEach(slide => {
    const body = document.createElement('div');
    body.className = 'slide-motion';
    const authored = [...slide.childNodes].filter(node =>
      node.nodeType !== 1 || !node.matches('.slide-footer, .slide-outline'));
    body.append(...authored);
    slide.prepend(body);
  });

  const deckLogo = document.querySelector('.deck-logo');
  const deckRules = document.querySelector('.deck-rules');

  function updateSecondaryOutline() {
    if (!secondary) return;
    secondary.querySelector(':scope > .slide-outline')?.remove();
    const outline = makeOutline(index);
    secondary.append(outline);
    // Built after the initial typesetting: render any formula in the titles.
    window.MathJax?.typesetPromise?.([outline]);
  }

  function show(i, all = false) {
    index = Math.max(0, Math.min(slides.length - 1, i));
    const isTitle = slides[index].classList.contains('title-slide');
    deckLogo.classList.toggle('is-title', isTitle);
    deckRules.classList.toggle('is-title', isTitle);

    slides.forEach((slide, j) => {
      slide.classList.toggle('is-active', j === index);
      slide.inert = j !== index;
      slide.setAttribute('aria-hidden', String(j !== index));
    });

    step = all ? buildGroups().length : 0;
    applyBuilds(all);

    count.textContent = (index + 1) + ' / ' + slides.length;
    history.replaceState(null, '', '#' + (index + 1));
  }

  // Progressive builds. Each click reveals one group of .step elements:
  // first the elements marked as1, as2 … as10 (equal classes appear
  // together), then the unnumbered steps, one per click in document order.
  // A .thenHide element disappears at the click after the one that revealed
  // it; one that is not a .step is visible at first and disappears at the
  // first click.
  const orderClasses = 10;

  function stepOrder(element) {
    for (let n = 1; n <= orderClasses; n++) {
      if (element.classList.contains('as' + n)) return n;
    }
    return 0;
  }

  function buildGroups() {
    const numbered = new Map();
    const unnumbered = [];
    slides[index].querySelectorAll('.step').forEach(element => {
      const order = stepOrder(element);
      if (!order) {
        unnumbered.push([element]);
        return;
      }
      if (!numbered.has(order)) numbered.set(order, []);
      numbered.get(order).push(element);
    });
    const ordered = [...numbered.keys()].sort((a, b) => a - b).map(order => numbered.get(order));
    return ordered.concat(unnumbered);
  }

  // Show the first `step` groups. A sticky note is shown only while its group
  // is the latest one, and never when the whole slide is shown at once.
  function applyBuilds(all = false) {
    buildGroups().forEach((group, g) => group.forEach(element => {
      const isNote = element.classList.contains('sticky');
      const latest = g === step - 1;
      const hidden = element.classList.contains('thenHide') && !latest;
      element.classList.toggle('is-revealed',
        g < step && !hidden && (!isNote || (latest && !all)));
    }));
    slides[index].querySelectorAll('.thenHide:not(.step)').forEach(element =>
      element.classList.toggle('is-hidden', step > 0));
  }

  // A sticky note occupies one progressive step; the next step dismisses it.
  // A sticky note marked thenHide disappears together with the next reveal.
  function visibleNotes() {
    return [...slides[index].querySelectorAll('.sticky.is-revealed:not(.thenHide)')];
  }

  function dismissNotes() {
    const notes = visibleNotes();
    notes.forEach(note => note.classList.remove('is-revealed'));
    return notes.length > 0;
  }

  document.querySelectorAll('.sticky').forEach(note => {
    note.addEventListener('click', () => note.classList.remove('is-revealed'));
  });

  function next() {
    if (secondary) {
      if (closingSecondary) return;
      if (secondaryIndex + 1 < secondaryPages().length) {
        showSecondary(secondaryIndex + 1);
      } else {
        closeSecondary(null, true);
        if (index < slides.length - 1) show(index + 1);
      }
      return;
    }
    if (dismissNotes()) return;
    if (step < buildGroups().length) {
      step++;
      applyBuilds();
    }
    else if (index < slides.length - 1) show(index + 1);
  }

  function prev() {
    if (secondary) { showSecondary(secondaryIndex - 1); return; }
    if (step > 0) {
      step--;
      applyBuilds();
    }
    else if (index > 0) show(index - 1, true);
  }

  function full() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }

  document.querySelector('#next').onclick = next;
  document.querySelector('#prev').onclick = prev;
  document.querySelector('#full').onclick = full;

  // Clicking the slide surface advances the progressive sequence.
  for (const slide of slides) {
    slide.addEventListener('click', event => {
      if (root.hasAttribute('data-disable-surface-navigation') || secondary || event.target.closest('a,button,input,textarea,select,.sticky,[contenteditable=true]')) return;
      if (window.getSelection()?.toString()) return;
      next();
    });
  }

  addEventListener('keydown', event => {
    if (secondary) {
      if (event.key.toLowerCase() === 'x' || event.key === 'Escape') {
        event.preventDefault();
        closeSecondary();
        return;
      }
      if (['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown', 'PageUp', 'PageDown'].includes(event.key)) {
        event.preventDefault();
        const direction = ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(event.key) ? -1 : 1;
        if (direction > 0) next();
        else showSecondary(secondaryIndex - 1);
        return;
      }
      if (event.key === 'Tab') {
        const page = secondaryPages()[secondaryIndex];
        const focusable = [...page.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),[tabindex="0"]')];
        if (focusable.length) {
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
        return;
      }
      if (event.key.toLowerCase() === 'f') full();
      return;
    }
    // Arrow keys always navigate whole slides, even after clicking a control.
    if (!event.target.closest('input,textarea,select,[contenteditable=true]')) {
      if (['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown'].includes(event.key)) {
        event.preventDefault();
        const direction = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1;
        const destination = index + direction;
        if (destination >= 0 && destination < slides.length) show(destination, direction < 0);
        return;
      }
    }
    if (event.target.closest('input,textarea,select,[contenteditable=true]')) return;
    if (['PageDown', ' '].includes(event.key)) {
      event.preventDefault();
      next();
    } else if (event.key === 'PageUp') {
      event.preventDefault();
      prev();
    } else if (event.key === 'Home') {
      show(0);
    } else if (event.key === 'End') {
      show(slides.length - 1, true);
    } else if (event.key.toLowerCase() === 'x') {
      dismissNotes();
    } else if (event.key.toLowerCase() === 'f') {
      full();
    }
  });

  // A hash is a slide number (#12) or the id of an element in a slide (#rdf-details).
  function slideFromHash(hash) {
    const key = decodeURIComponent(hash.replace(/^#/, ''));
    if (/^\d+$/.test(key)) return Math.max(0, Number(key) - 1);
    const target = key && document.getElementById(key)?.closest('.slide');
    return target ? slides.indexOf(target) : -1;
  }

  addEventListener('hashchange', () => {
    closeSecondary(null, true);
    show(Math.max(0, slideFromHash(location.hash)));
  });

  // In-page links to a slide id move to that slide without scrolling the page.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || link.classList.contains('secondary')) return;
    const target = slideFromHash(link.getAttribute('href'));
    if (target < 0 || /^#\d*$/.test(link.getAttribute('href'))) return;
    event.preventDefault();
    closeSecondary(null, true);
    show(target, target < index);
  });

  // .smaller reduces by 10% the font size of an element and of everything
  // inside it, whatever rule sets each size; nested .smaller compound.
  // All sizes are read before any is written. MathJax internals follow their
  // container; the generated outline and footer are left unchanged.
  function applySmaller() {
    const sizes = new Map();
    document.querySelectorAll('.smaller').forEach(root => {
      [root, ...root.querySelectorAll('*')].forEach(element => {
        if (sizes.has(element)) return;
        if (element.closest('.slide-outline, .slide-footer')) return;
        if (element.tagName !== 'MJX-CONTAINER' && element.closest('mjx-container')) return;
        let factor = 1;
        for (let node = element.closest('.smaller'); node; node = node.parentElement?.closest('.smaller')) {
          factor *= 0.9;
        }
        sizes.set(element, parseFloat(getComputedStyle(element).fontSize) * factor);
      });
    });
    sizes.forEach((size, element) => element.style.setProperty('font-size', size + 'px'));
  }

  applySmaller();
  addEventListener('resize', fit);
  fit();
  show(Math.max(0, slideFromHash(location.hash)));
  requestAnimationFrame(() => requestAnimationFrame(() => {
    deckLogo.classList.add('is-ready');
    deckRules.classList.add('is-ready');
  }));
})();
