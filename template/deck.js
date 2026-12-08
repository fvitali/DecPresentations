(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const root = document.documentElement;
  const templateURL = new URL('.', document.currentScript.src);
  const count = document.querySelector('#count');

  // Load the combined TeX/MathML renderer for mathematical presentations.
  window.MathJax = {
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

  // Assemble the institutional footer for each content slide.
  for (const slide of slides) {
    if (slide.classList.contains('title-slide') || slide.querySelector('.unibo-signature')) continue;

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

    const footer = slide.querySelector('footer');
    const title = footer?.firstElementChild || document.createElement('span');
    const page = footer?.lastElementChild || document.createElement('span');

    if (!footer) {
      title.textContent = document.title;
      page.textContent = String(slides.indexOf(slide) + 1).padStart(2, '0');
    }

    title.classList.add('footer-presentation-title');
    page.classList.add('footer-page-number');

    const row = document.createElement('div');
    row.className = 'slide-footer';
    row.append(brand, title, page);
    if (footer) footer.remove();
    slide.append(row);
  }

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
    const pages = [...sequence.querySelectorAll('.secondary-slide')];
    pages.forEach(page => {
      page.hidden = true;
      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'secondary-close';
      close.textContent = '×';
      close.setAttribute('aria-label', 'Close supplementary slides');
      close.addEventListener('click', closeSecondary);
      const number = document.createElement('span');
      number.className = 'secondary-page-number';
      page.append(close, number);
    });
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
      page.querySelector('.secondary-page-number').textContent =
        primaryPageLabel() + letterSuffix(j);
    });
    count.textContent = primaryPageLabel() + letterSuffix(secondaryIndex);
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

  document.querySelectorAll('.secondary-link').forEach(link => {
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

  function show(i, all = false) {
    index = Math.max(0, Math.min(slides.length - 1, i));

    slides.forEach((slide, j) => {
      slide.classList.toggle('is-active', j === index);
      slide.inert = j !== index;
      slide.setAttribute('aria-hidden', String(j !== index));
    });

    const builds = [...slides[index].querySelectorAll('.reveal-step')];
    step = all ? builds.length : 0;
    builds.forEach((element, j) => element.classList.toggle('is-revealed', j < step && !element.classList.contains('sticky-note')));

    count.textContent = (index + 1) + ' / ' + slides.length;
    history.replaceState(null, '', '#' + (index + 1));
  }

  // A sticky note occupies one progressive step; the next step dismisses it.
  function primaryBuilds() {
    return [...slides[index].querySelectorAll('.reveal-step')];
  }

  function visibleNotes() {
    return [...slides[index].querySelectorAll('.sticky-note.is-revealed')];
  }

  function dismissNotes() {
    const notes = visibleNotes();
    notes.forEach(note => note.classList.remove('is-revealed'));
    return notes.length > 0;
  }

  document.querySelectorAll('.sticky-note').forEach(note => {
    note.addEventListener('click', () => note.classList.remove('is-revealed'));
  });

  function next() {
    if (secondary) { showSecondary(secondaryIndex + 1); return; }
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
        showSecondary(secondaryIndex + direction);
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
        if (destination >= 0 && destination < slides.length) show(destination, true);
        return;
      }
    }
    if (event.target.closest('button,input,textarea,a')) return;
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
})();
