(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const root = document.documentElement;
  const templateURL = new URL('.', document.currentScript.src);
  const count = document.querySelector('#count');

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
    builds.forEach((element, j) => element.classList.toggle('is-revealed', j < step));

    count.textContent = (index + 1) + ' / ' + slides.length;
    history.replaceState(null, '', '#' + (index + 1));
  }

  function next() {
    const builds = slides[index].querySelectorAll('.reveal-step');
    if (step < builds.length) builds[step++].classList.add('is-revealed');
    else if (index < slides.length - 1) show(index + 1);
  }

  function prev() {
    if (step > 0) slides[index].querySelectorAll('.reveal-step')[--step].classList.remove('is-revealed');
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
    } else if (event.key.toLowerCase() === 'f') {
      full();
    }
  });

  addEventListener('hashchange', () => show(Number(location.hash.slice(1)) - 1 || 0));
  addEventListener('resize', fit);
  fit();
  show(Number(location.hash.slice(1)) - 1 || 0);
})();
