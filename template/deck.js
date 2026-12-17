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

  // Flatten the primary flow and its supplementary titles, in their authored order.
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
    const seen = new Set();
    slide.querySelectorAll('a.secondary').forEach(link => {
      const sequence = sequences.find(s => '#' + s.id === link.getAttribute('href'));
      if (!sequence || seen.has(sequence)) return;
      seen.add(sequence);
      sequence.querySelectorAll('embedded-page').forEach((page, sub) => {
        outlineEntries.push({ primary, sequence, sub, link,
          title: outlineTitle(page, 'Supplement ' + (sub + 1)) });
      });
    });
  });

  function makeOutline(primary, sequence = null, sub = null) {
    // Expand supplementary entries only for their own parent slide.
    const entries = outlineEntries.filter(entry => !entry.sequence || entry.primary === primary);
    const active = entries.findIndex(entry =>
      entry.primary === primary && (sequence
        ? entry.sequence === sequence && entry.sub === sub
        : !entry.sequence));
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
      if (entry.sequence) item.classList.add('outline-secondary');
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
        if (secondary && entry.primary === index && entry.sequence === secondary) {
          showSecondary(entry.sub);
          return;
        }
        if (secondary) closeSecondary(null, true);
        if (entry.primary !== index) show(entry.primary, entry.primary < index);
        if (entry.sequence) {
          openSecondary(entry.sequence, entry.link);
          if (entry.sub !== 0) showSecondary(entry.sub);
        }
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
    secondary.append(makeOutline(index, secondary, secondaryIndex));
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

    const builds = [...slides[index].querySelectorAll('.step')];
    step = all ? builds.length : 0;
    builds.forEach((element, j) => element.classList.toggle('is-revealed', j < step && !element.classList.contains('sticky')));

    count.textContent = (index + 1) + ' / ' + slides.length;
    history.replaceState(null, '', '#' + (index + 1));
  }

  // A sticky note occupies one progressive step; the next step dismisses it.
  function primaryBuilds() {
    return [...slides[index].querySelectorAll('.step')];
  }

  function visibleNotes() {
    return [...slides[index].querySelectorAll('.sticky.is-revealed')];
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
    const builds = primaryBuilds();
    if (step < builds.length) builds[step++].classList.add('is-revealed');
    else if (index < slides.length - 1) show(index + 1);
  }

  function prev() {
    if (secondary) { showSecondary(secondaryIndex - 1); return; }
    if (step > 0) {
      dismissNotes();
      primaryBuilds()[--step].classList.remove('is-revealed');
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

  addEventListener('hashchange', () => {
    closeSecondary(null, true);
    show(Number(location.hash.slice(1)) - 1 || 0);
  });
  addEventListener('resize', fit);
  fit();
  show(Number(location.hash.slice(1)) - 1 || 0);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    deckLogo.classList.add('is-ready');
    deckRules.classList.add('is-ready');
  }));
})();
