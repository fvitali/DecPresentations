// On content pages, arrows navigate build steps like the space bar.
(() => {
  const activeContentPage = () => document.querySelector('content-page.is-active');
  // The introduction advances one reveal at a time on mouse clicks.
  // A page marked .hide is removed from the deck, so each block checks its page.
  const intro = document.getElementById('provenance-statements');
  intro?.addEventListener('click', event => {
    if (!intro.classList.contains('is-active') || intro.inert) return;
    if (event.target.closest('a,button,input,textarea,select,' +
        '.sticky,[contenteditable=true]')) return;
    if (window.getSelection()?.toString()) return;
    document.getElementById('next').click();
  });
  window.addEventListener('keydown', event => {
    if (!activeContentPage() || !['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(event.key)) return;
    if (event.target.closest?.('input,textarea,select,[contenteditable=true]')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    document.getElementById(['ArrowLeft','ArrowUp'].includes(event.key) ? 'prev' : 'next').click();
  }, true);
})();

// Align the earlier reproduction to the restored one using the unchanged
// central/lower area of the painting. Only the earlier image is transformed.
(() => {
  const panel = document.querySelector('#vermeer .image-stage');
  if (!panel) return;
  const before = panel.querySelector('.original');
  const after = panel.querySelector('.restored');
  const W = 220, H = 280;
  function gradients(img) {
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d', {willReadFrequently:true});
    ctx.drawImage(img, 0, 0, W, H);
    const pixels = ctx.getImageData(0,0,W,H).data;
    const lum = new Float32Array(W*H);
    for (let i=0;i<lum.length;i++) lum[i]=.299*pixels[4*i]+.587*pixels[4*i+1]+.114*pixels[4*i+2];
    const gx = new Float32Array(W*H), gy = new Float32Array(W*H);
    for(let y=2;y<H-2;y++) for(let x=2;x<W-2;x++){
      const p=y*W+x;
      const dx=lum[p+2]-lum[p-2], dy=lum[p+2*W]-lum[p-2*W];
      const norm=Math.sqrt(64+dx*dx+dy*dy);
      gx[p]=dx/norm; gy[p]=dy/norm;
    }
    return {gx,gy};
  }
  let alignment;
  function apply() {
    if (!alignment || !panel.clientWidth || !panel.clientHeight) return;
    const [sx,sy,tx,ty]=alignment;
    const pw=panel.clientWidth, ph=panel.clientHeight;
    const k=Math.min(pw/after.naturalWidth,ph/after.naturalHeight);
    const aw=after.naturalWidth*k, ah=after.naturalHeight*k;
    const bw=aw/sx, bh=ah/sy;
    Object.assign(before.style,{
      inset:'auto', objectFit:'fill',
      width:(100*bw/pw)+'%', height:(100*bh/ph)+'%',
      left:(100*((pw-aw)/2-tx*bw)/pw)+'%',
      top:(100*(-ty*bh)/ph)+'%'
    });
  }
  function register(){
    const a=gradients(after), b=gradients(before), points=[];
    // Exclude the changed upper-right background and the outer borders.
    for(let y=92;y<238;y+=4) for(let x=33;x<148;x+=4) {
      const p=y*W+x;
      if(a.gx[p]**2+a.gy[p]**2>.30) points.push([x/W,y/H,a.gx[p],a.gy[p]]);
    }
    if(points.length<100) return;
    function score(sx,sy,tx,ty) {
      let dot=0,aa=0,bb=0,n=0;
      for(const [x,y,gx,gy] of points){
        const ix=Math.round((sx*x+tx)*W), iy=Math.round((sy*y+ty)*H);
        if(ix<2||ix>=W-2||iy<2||iy>=H-2) continue;
        const p=iy*W+ix, u=b.gx[p], v=b.gy[p];
        dot+=gx*u+gy*v; aa+=gx*gx+gy*gy; bb+=u*u+v*v; n++;
      }
      return n<points.length*.90 ? -1 : dot/Math.sqrt(aa*bb+1e-9);
    }
    let best=[1,1,0,0], value=score(...best);
    function consider(p){const v=score(...p);if(v>value){best=p;value=v;}}
    for(let s=.65;s<=1.21;s+=.04)
      for(let tx=-.17;tx<=.30;tx+=.035)
        for(let ty=-.17;ty<=.30;ty+=.035) consider([s,s,tx,ty]);
    // Refine scale and translation jointly around the strongest match.
    for(const d of [.02,.01,.005,.0025,.00125]){
      const c=best.slice();
      for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++)
        for(let u=-2;u<=2;u++) for(let v=-2;v<=2;v++)
          consider([c[0]+i*d,c[1]+j*d,c[2]+u*d,c[3]+v*d]);
    }
    if(value>.20){alignment=best;apply();}
    panel.dataset.registrationScore=value.toFixed(3);
    if(alignment) panel.dataset.registrationTransform=alignment.map(x=>x.toFixed(5)).join(',');
  }
  Promise.all([before.decode(),after.decode()]).then(register).catch(console.warn);
  new ResizeObserver(apply).observe(panel);
})();

// The embedded players cannot capture the presentation's keyboard.
(() => {
  const slide = document.getElementById('swans');
  if (!slide) return;
  const entries = [...slide.querySelectorAll('.music-excerpt')].map(el => {
    const frame = el.querySelector('iframe');
    return {el, frame, base:frame.getAttribute('src'), visible:false,
      button:el.querySelector('.music-toggle'), player:null, ready:false, pending:false};
  });
  function label(e, text) { e.button.textContent=text; }
  function stop(e) {
    e.pending=false;
    if(e.ready) e.player.stopVideo();
    else if(e.frame.getAttribute('src')!==e.base) e.frame.src=e.base;
    label(e,'Play');
  }
  function start(e) {
    for(const other of entries) if(other!==e) stop(other);
    e.pending=true;
    if(e.ready) {
      e.pending=false;
      const url=new URL(e.base);
      e.player.loadVideoById({videoId:url.pathname.split('/').pop(),
        startSeconds:Number(url.searchParams.get('start')),
        endSeconds:Number(url.searchParams.get('end'))});
    }
    label(e,'Stop');
  }
  for(const e of entries) e.button.addEventListener('click', () => {
    e.button.focus({preventScroll:true});
    if(e.button.textContent==='Stop') stop(e);
    else start(e);
  });
  let finalStop = false;
  function sync() {
    const active=slide.classList.contains('is-active');
    const atFinalStop=active && slide.querySelector('.build-5').classList.contains('is-revealed');
    for(const e of entries) {
      const step=e.el.dataset.reveal;
      const visible=active && (!step || slide.querySelector('.build-'+step)?.classList.contains('is-revealed'));
      if(!visible && e.visible) stop(e);
      if(visible && !e.visible && step && !atFinalStop) start(e);
      e.visible=visible;
    }
    if(atFinalStop && !finalStop) for(const e of entries) stop(e);
    finalStop=atFinalStop;
  }
  new MutationObserver(sync).observe(slide,{attributes:true,attributeFilter:['class'],subtree:true});
  sync();
  function init() {
    for(const e of entries) e.player=new YT.Player(e.frame,{events:{
      onReady:()=>{e.ready=true;if(e.pending && e.visible)start(e);},
      onStateChange:ev=>{if(ev.data===1||ev.data===3)label(e,'Stop');else if(ev.data===0||ev.data===2||ev.data===5)label(e,'Play');},
      onAutoplayBlocked:()=>label(e,'Play'),
      onError:()=>label(e,'Play')
    }});
  }
  if(window.YT?.Player) init();
  else {
    const previous=window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady=()=>{if(typeof previous==='function')previous();init();};
    const api=document.createElement('script');
    api.src='https://www.youtube.com/iframe_api';
    document.head.append(api);
  }
})();

// Diagrams are web components that draw their SVG from plain markup, so that
// no SVG appears in the page source. Each draws into a 1160-unit-wide viewBox
// and takes the .diagram styles (outline, fact, claim, strong, small, label,
// edge, edge-muted). kind="fact" is blue, kind="claim" is red.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const W = 1160;
  let markerCount = 0;

  function el(name, attributes = {}, text = null) {
    const node = document.createElementNS(NS, name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    if (text !== null) node.textContent = text;
    return node;
  }

  const text = (x, y, content, cls = null) =>
    el('text', cls ? { x, y, class: cls } : { x, y }, content ?? '');
  const attr = (node, name) => node?.getAttribute(name) || '';
  const content = node => node?.textContent.trim() || '';

  // Arrow heads, one per colour, in a single <defs>; returns their url()s.
  function arrows(svg, ...colours) {
    const defs = el('defs');
    const urls = colours.map(colour => {
      const id = 'diagram-arrow-' + (++markerCount);
      const marker = el('marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5,
        markerWidth: 7, markerHeight: 7, orient: 'auto' });
      marker.append(el('path', { d: 'M0 0L10 5L0 10Z', fill: colour }));
      defs.append(marker);
      return `url(#${id})`;
    });
    svg.append(defs);
    return urls;
  }

  // define('name', height, draw): height is a number or a function of the host.
  function define(name, height, draw) {
    customElements.define(name, class extends HTMLElement {
      connectedCallback() {
        if (this.querySelector(':scope > svg')) return;
        const h = typeof height === 'function' ? height(this) : height;
        const svg = el('svg', { class: 'diagram', viewBox: `0 0 ${W} ${h}`, role: 'img' });
        if (this.hasAttribute('aria-label')) svg.setAttribute('aria-label', this.getAttribute('aria-label'));
        draw(this, svg, h);
        this.replaceChildren(svg);
      }
    });
  }

  // <branch-diagram caption="…">: a root box and a row of branch boxes below
  // it. Boxes are HTML, so a branch-node may contain any markup (paragraphs,
  // code, formulas); only the connecting lines are SVG. heading and note are
  // optional; kind is fact (blue) or claim (red).
  //   <branch-root>Salvator Mundi</branch-root>
  //   <branch-node kind="fact" heading="According to Kemp" note="Sole authorship">
  //     <p>Leonardo</p>
  //     <pre>GRAPH ex:OnlyLeonardo { … }</pre>
  //   </branch-node>
  customElements.define('branch-diagram', class extends HTMLElement {
    connectedCallback() {
      if (this.querySelector(':scope > .branch-row')) return;
      const root = this.querySelector(':scope > branch-root');
      const nodes = [...this.querySelectorAll(':scope > branch-node')];
      if (this.hasAttribute('aria-label')) {
        this.setAttribute('role', 'figure');
      }
      for (const node of nodes) {
        node.classList.add(attr(node, 'kind') || 'fact');
        if (node.hasAttribute('heading')) {
          node.prepend(Object.assign(document.createElement('div'),
            { className: 'branch-heading', textContent: attr(node, 'heading') }));
        }
        if (node.hasAttribute('note')) {
          node.append(Object.assign(document.createElement('div'),
            { className: 'branch-note', textContent: attr(node, 'note') }));
        }
      }
      // Lines from the root to the centre of each branch, in units of a
      // 1160-wide drawing whose row has 10-unit margins and 24-unit gaps.
      const margin = 10, gap = 24, centre = W / 2;
      const width = (W - 2 * margin - (nodes.length - 1) * gap) / nodes.length;
      const centres = nodes.map((_, i) => margin + i * (width + gap) + width / 2);
      const links = el('svg', { class: 'branch-links', viewBox: `0 0 ${W} 71`,
        preserveAspectRatio: 'none', 'aria-hidden': 'true' });
      links.append(el('path', { class: 'edge-muted', 'vector-effect': 'non-scaling-stroke',
        d: `M${centre} 0 V40 ` + centres.map(x => `M${centre} 40 H${x} V71`).join(' ') }));
      const row = Object.assign(document.createElement('div'), { className: 'branch-row' });
      row.style.setProperty('--branches', nodes.length);
      row.append(...nodes);
      root?.after(links, row);
      if (this.hasAttribute('caption')) {
        this.append(Object.assign(document.createElement('div'),
          { className: 'branch-caption', textContent: attr(this, 'caption') }));
      }
    }
  });

  // <inclusion-diagram>: how a world w relates to reality r, one panel each.
  //   <inclusion-panel heading="Epistemic" relation="inside" note="w ⊆ r"></inclusion-panel>
  // relation: overlap (no inclusion), inside (w ⊆ r) or contains (r ⊆ w).
  define('inclusion-diagram', 350, (host, svg) => {
    const panels = [...host.querySelectorAll('inclusion-panel')];
    const centres = panels.map((_, i) => 192 + i * 388);
    panels.forEach((_, i) => svg.append(
      el('rect', { class: 'outline', x: 12 + i * 388, y: 12, width: 360, height: 320, rx: 12 })));
    panels.forEach((panel, i) => svg.append(text(centres[i], 51, attr(panel, 'heading'), 'strong')));
    panels.forEach((panel, i) => {
      const c = centres[i];
      const big = { cx: c, cy: 170, rx: 142, ry: 94 }, small = { cx: c, cy: 170, rx: 71, ry: 50 };
      const relation = attr(panel, 'relation');
      if (relation === 'inside') {
        svg.append(el('ellipse', { class: 'fact', ...big }), el('ellipse', { class: 'claim', ...small }),
          text(c - 101, 177, 'r'), text(c, 178, 'w'));
      } else if (relation === 'contains') {
        svg.append(el('ellipse', { class: 'claim', ...big }), el('ellipse', { class: 'fact', ...small }),
          text(c + 99, 177, 'w'), text(c, 178, 'r'));
      } else {
        svg.append(el('ellipse', { class: 'fact', cx: c - 44, cy: 170, rx: 94, ry: 76 }),
          el('ellipse', { class: 'claim', cx: c + 51, cy: 170, rx: 97, ry: 76, 'fill-opacity': '.72' }),
          text(c - 78, 178, 'r'), text(c + 76, 178, 'w'));
      }
    });
    panels.forEach((panel, i) => svg.append(text(centres[i], 302, attr(panel, 'note'), 'small')));
  });

  // <permeation-diagram>: reality as a region holding the facts and the
  // epistemic world; the epistemic world feeds the facts (inside-out, `in`),
  // reality feeds the conjectural world (outside-in, `out`), and the doxastic
  // world stays apart. Worlds are placed by their stance; notes split at " · ".
  //   <permeation-reality heading="Reality" in="T" out="C"></permeation-reality>
  //   <permeation-facts heading="Facts" note="Moby Dick is a whale · Toothless is a dragon"></permeation-facts>
  //   <permeation-world stance="doxastic" kind="claim" heading="Bruce believes" note="…">Whales are fish</permeation-world>
  //   <permeation-world stance="epistemic" …> and <permeation-world stance="conjectural" …>
  define('permeation-diagram', 400, (host, svg) => {
    const reality = host.querySelector('permeation-reality');
    const facts = host.querySelector('permeation-facts');
    const world = stance => host.querySelector(`permeation-world[stance="${stance}"]`);
    const [red] = arrows(svg, '#9c2020');

    const box = (node, x, y, width, kind) => {
      const lines = attr(node, 'note').split(' · ').filter(Boolean);
      const main = content(node);
      const height = 60 + (main ? 35 : 0) + lines.length * 30;
      const c = x + width / 2;
      svg.append(el('rect', { class: kind, x, y, width, height, rx: 12 }),
        text(c, y + 35, attr(node, 'heading'), 'strong'));
      let line = y + 35;
      if (main) svg.append(text(c, line += 35, main));
      lines.forEach(note => svg.append(text(c, line += 30, note, 'small')));
      if (node?.hasAttribute('stance')) {
        svg.append(text(x + 4, y - 10, attr(node, 'stance'), 'stance'));
      }
      return { x, y, width, height, c };
    };

    svg.append(el('rect', { class: 'reality', x: 380, y: 6, width: 400, height: 388, rx: 60 }),
      text(580, 42, attr(reality, 'heading'), 'strong'));
    const f = box(facts, 410, 62, 340, 'outline');
    const inner = box(world('epistemic'), 410, 250, 340, attr(world('epistemic'), 'kind') || 'fact');
    box(world('doxastic'), 10, 140, 320, attr(world('doxastic'), 'kind') || 'claim');
    const right = box(world('conjectural'), 830, 140, 320, attr(world('conjectural'), 'kind') || 'claim');

    const top = f.y + f.height;
    svg.append(
      el('path', { class: 'edge', d: `M580 ${inner.y} V${top + 2}`, 'marker-end': red }),
      text(596, (inner.y + top) / 2 + 8, attr(reality, 'in'), 'label'),
      el('path', { class: 'edge', d: `M780 ${right.y + right.height / 2} H${right.x - 2}`, 'marker-end': red }),
      text(805, right.y + right.height / 2 - 12, attr(reality, 'out'), 'label'));
  });

  // <endorsement-diagram>: accounts in a row; the endorsed one (the first or
  // the last) leads to the accepted result, the others stay recorded.
  //   <endorsement-account kind="fact" note="Account A" endorsed="Endorsed">Leonardo alone</endorsement-account>
  //   <endorsement-result heading="Accepted author">Leonardo</endorsement-result>
  //   <endorsement-rest note="…">Other accounts remain in the catalogue</endorsement-rest>
  define('endorsement-diagram', 340, (host, svg) => {
    const accounts = [...host.querySelectorAll('endorsement-account')];
    const result = host.querySelector('endorsement-result');
    const rest = host.querySelector('endorsement-rest');
    const [red] = arrows(svg, '#9c2020');
    const xs = accounts.map((_, i) => 12 + i * 393);
    accounts.forEach((account, i) => svg.append(
      el('rect', { class: attr(account, 'kind') || 'fact', x: xs[i], y: 12, width: 350, height: 95, rx: 14 }),
      text(xs[i] + 175, 49, content(account), 'strong'),
      text(xs[i] + 175, 80, attr(account, 'note'), 'small')));
    const e = Math.max(0, accounts.findIndex(account => account.hasAttribute('endorsed')));
    const ec = xs[e] + 175;
    svg.append(
      el('path', { class: 'edge', d: `M${ec} 107 V197`, 'marker-end': red }),
      text(ec + 118, 153, attr(accounts[e], 'endorsed'), 'label'),
      el('rect', { class: 'fact', x: xs[e], y: 198, width: 350, height: 110, rx: 14 }),
      text(ec, 239, attr(result, 'heading'), 'strong'),
      text(ec, 280, content(result)));
    const others = xs.filter((_, i) => i !== e);
    const left = Math.min(...others), right = Math.max(...others) + 350;
    const rc = Math.floor((left + right) / 2);
    svg.append(
      el('rect', { class: 'outline', x: left, y: 198, width: right - left, height: 110, rx: 14 }),
      text(rc, 239, content(rest), 'strong'),
      text(rc, 280, attr(rest, 'note'), 'small'));
  });

  // <slicing-diagram>: six statements checked pairwise, then sliced into two
  // independent components of three.
  //   <slicing-side heading="Whole dataset" note="15 pair checks"></slicing-side> ×2
  define('slicing-diagram', 320, (host, svg) => {
    const [whole, sliced] = host.querySelectorAll('slicing-side');
    const nodes = [[100, 100], [250, 80], [400, 100], [105, 225], [250, 255], [395, 225]];
    const triangle = [[724, 110], [848, 110], [786, 233]], shift = 251;
    svg.append(text(260, 35, attr(whole, 'heading'), 'strong'), text(900, 35, attr(sliced, 'heading'), 'strong'));
    const pairs = el('g', { stroke: '#aaa', 'stroke-width': 2 });
    nodes.forEach(([x1, y1], i) => nodes.slice(i + 1).forEach(([x2, y2]) =>
      pairs.append(el('line', { x1, y1, x2, y2 }))));
    svg.append(pairs);
    nodes.forEach(([cx, cy]) => svg.append(el('circle', { class: 'claim', cx, cy, r: 27 })));
    svg.append(
      el('text', { x: 570, y: 178, style: 'font-size:54px;fill:#9c2020' }, '→'),
      el('rect', { class: 'outline', x: 670, y: 63, width: 226, height: 220, rx: 12 }),
      el('rect', { class: 'outline', x: 670 + shift, y: 63, width: 226, height: 220, rx: 12 }));
    const components = [0, shift].map(dx => triangle.map(([x, y]) => [x + dx, y]));
    const edges = el('g', { stroke: '#777', 'stroke-width': 3 });
    components.forEach(([a, b, c]) => edges.append(
      el('path', { d: `M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${c[0]} ${c[1]} Z`, fill: 'none' })));
    svg.append(edges);
    components.flat().forEach(([cx, cy]) => svg.append(el('circle', { class: 'fact', cx, cy, r: 27 })));
    svg.append(text(260, 310, attr(whole, 'note'), 'small'), text(909, 310, attr(sliced, 'note'), 'small'));
  });
})();
