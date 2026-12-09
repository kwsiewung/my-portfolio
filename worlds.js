(() => {
  const portal = document.querySelector('.worlds');
  const view = portal.querySelector('.worlds-view');
  const heading = portal.querySelector('.worlds-heading');
  const field = portal.querySelector('.worlds-stage');
  const art = portal.querySelector('.worlds-art');
  const animals = portal.querySelector('.worlds-animals');
  const nextChapter = document.querySelector('.works-track');
  const firstProject = nextChapter.querySelector('.works-first');
  const motionControl = document.querySelector('.motion-toggle');
  const compact = matchMedia('(max-width: 760px)');
  const svgNS = 'http://www.w3.org/2000/svg';
  // Visible sprites are smaller than the atlas frame. These widths include its transparent margins.
  const actorWidths = { mouse: [85, 62], rabbit: [126, 91], cat: [142, 98], dog: [165, 117], turtle: [110, 81], bird: [96, 72] };
  const mobileWidth = 420;
  const mobileStep = 224;
  const mobileHeight = 945;
  const letterX = (i) => i % 2 ? 169 : 27;
  const letterY = (i) => 20 + i * mobileStep;
  const actorSlots = [
    { range: [.055, .195], species: ['rabbit', 'mouse'], ground: 258 },
    { range: [.285, .433], species: ['turtle', 'bird'], ground: 257 },
    { range: [.536, .674], species: ['cat', 'dog'], ground: 257 },
    { range: [.787, .942], species: ['rabbit', 'bird'], ground: 256 }
  ];
  const gaits = { bird: 'fly', rabbit: 'hop', turtle: 'slow-walk' };
  const entranceGaits = { bird: 'fly', rabbit: 'hop', dog: 'run' };
  const entranceSpecies = ['rabbit', 'bird', 'dog', 'rabbit'];
  const pauses = { bird: 'glide', cat: 'look-around', dog: 'tail-wag', turtle: 'rest' };
  const seasons = ['spring', 'summer', 'autumn', 'winter'];
  const boundaries = [
    'M0 0H238C268 46 153 85 186 135C209 170 281 215 225 286H0Z',
    'M238 0H424C407 55 524 96 485 145C458 180 406 214 464 286H225C281 215 209 170 186 135C153 85 268 46 238 0Z',
    'M424 0H716C750 45 618 94 653 144C681 198 750 230 703 286H464C406 214 458 180 485 145C524 96 407 55 424 0Z',
    'M716 0H900V286H703C750 230 681 198 653 144C618 94 750 45 716 0Z'
  ];
  const glyphs = [
    'M2 12H48L67 151L94 12H132L157 151L178 12H223L181 212H136L112 94L86 212H41Z',
    'M112 8C184 8 217 50 217 112S184 216 112 216S7 174 7 112S40 8 112 8ZM112 51C76 51 55 73 55 112S76 173 112 173S169 151 169 112S148 51 112 51Z',
    'M13 12H123C179 12 204 36 204 75C204 107 188 128 163 137L216 212H157L112 149H61V212H13ZM61 53V107H119C143 107 155 99 155 79S143 53 119 53Z',
    'M15 12H63V100L156 12H219L124 105L221 212H157L90 139L63 164V212H15Z'
  ];
  const atmosphere = [
    ['summer/clouds/small-cloud-wispy.webp', 264, -18, 154, 52, 'cloud'],
    ['autumn/lighting/golden-light.webp', 497, -20, 205, 128, 'light'],
    ['winter/fog/soft-winter-fog.webp', 694, 112, 239, 116, 'fog']
  ];
  const details = [
    ['spring/vegetation/flowering-branch.png', -27, -8, 132, 92, 'sway'],
    ['summer/vegetation/shade-tree.webp', 419, 183, 70, 78, 'sway'],
    ['autumn/vegetation/autumn-bush-russet.png', 633, 208, 80, 50, 'sway'],
    ['winter/vegetation/snowy-pine.png', 850, 132, 87, 128, ''],
    ['winter/snow/typography-snow-edge.webp', 678, 24, 66, 20, ''],
    ['winter/snow/snow-cap-irregular.png', 817, 26, 76, 20, ''],
    ['winter/snowman/snowman.webp', 839, 220, 42, 49, 'snowman']
  ];
  const banks = [
    ['spring/vegetation/fresh-grass.webp', -10, 240, 134, 45, 'sway'],
    ['spring/flowers/wildflower-cluster.png', 16, 201, 61, 72, 'sway'],
    ['spring/flowers/crocus-bud.webp', 108, 224, 32, 46, 'seed'],
    ['spring/flowers/crocus-full-bloom.webp', 108, 224, 32, 46, 'bud'],
    ['spring/vegetation/fresh-grass.webp', 156, 252, 105, 37, 'sway'],
    ['summer/vegetation/summer-grass.png', 237, 238, 72, 45, 'sway'],
    ['spring/objects/stone-cluster.png', 370, 249, 47, 30, ''],
    ['autumn/vegetation/dry-yellow-grass.png', 458, 228, 80, 56, 'sway'],
    ['autumn/objects/fallen-leaf-pile.webp', 550, 254, 88, 25, 'rustle'],
    ['autumn/objects/fallen-leaf-pile.webp', 635, 257, 73, 22, 'rustle'],
    ['winter/snow/ground-snow-pile.webp', 686, 248, 115, 36, ''],
    ['winter/snow/ground-snow-pile.webp', 824, 253, 99, 34, '']
  ];
  const motes = [
    ['spring/petals/petal-pink-notched', 'spring/petals/petal-white-curled'],
    ['summer/weather/raindrop'],
    ['autumn/leaves/maple-red-curled', 'autumn/leaves/ginkgo-gold-turned'],
    ['winter/snowflakes/snowflake-dendritic', 'winter/snowflakes/snowflake-diamond']
  ];
  let portalVisible = false;
  let running = false;
  let frame = 0;
  let scrollFrame = 0;
  let last = 0;
  let elapsed = 0;
  let nextAnimal = 0;
  let entranceAnimal = true;
  let journey = 0;
  let handoff = 1;
  let handoffStart = 0;
  let measurePending = true;
  let renderedJourney = -1;
  let foreground;
  let mobileWinter;
  let mobileWinterScenery;
  let mobileObserver;
  let mobileRegions = [];
  let interactionTargets = [];
  let lastInteraction = -Infinity;
  let plantReaction;
  const wandering = [];

  function svg(tag, attrs, parent) {
    const node = document.createElementNS(svgNS, tag);
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
    parent.append(node);
    return node;
  }

  function image(parent, path, x, y, width, height, className = '') {
    return svg('image', { href: livingWorldBase + path, x, y, width, height, class: className }, parent);
  }

  // Sample the paper edge once so zooming only has to draw ordinary paths.
  function paperEdge(outline, defs) {
    return outline.match(/M[^M]+/g).map((contour, index) => {
      const probe = svg('path', { d: contour }, defs);
      const length = probe.getTotalLength();
      const steps = Math.ceil(length / 2.4);
      const points = [];
      for (let i = 0; i < steps; i += 1) {
        const distance = length * i / steps;
        const point = probe.getPointAtLength(distance);
        const before = probe.getPointAtLength(Math.max(0, distance - .6));
        const after = probe.getPointAtLength(Math.min(length, distance + .6));
        const dx = after.x - before.x;
        const dy = after.y - before.y;
        const normal = Math.hypot(dx, dy) || 1;
        const roughness = .7 * Math.sin(i * 2.23 + index) + .38 * Math.sin(i * 4.47);
        points.push((point.x - dy * roughness / normal).toFixed(2) + ' ' + (point.y + dx * roughness / normal).toFixed(2));
      }
      probe.remove();
      return 'M' + points.join('L') + 'Z';
    }).join('');
  }

  function plant(group, entries) {
    for (const [i, [path, x, y, w, h, motion]] of entries.entries()) {
      const layer = image(group, 'seasons/' + path, x, y, w, h, motion ? 'worlds-detail worlds-' + motion : '');
      if (motion === 'sway') layer.style.setProperty('--sway-delay', -(i % 5) * 1.4 + 's');
    }
  }

  function drawInteraction(stage, index, x, y, mobile) {
    const hotspots = [[79, 235], [334, 218], [595, 251], [744, 44]];
    const [left, top] = hotspots[index];
    const centreX = mobile ? left + x - index * 224 : left;
    const centreY = mobile ? top + y - 24 : top;
    const group = svg('g', { class: 'worlds-reaction', transform: 'translate(' + centreX + ' ' + centreY + ')' }, stage);
    const files = [
      ['seasons/spring/petals/petal-pink-notched.webp', 'seasons/spring/petals/petal-white-curled.webp'],
      ['effects/water-ripples.png'],
      ['seasons/autumn/leaves/maple-red-curled.webp', 'seasons/autumn/leaves/ginkgo-gold-turned.webp'],
      ['seasons/winter/snowflakes/snow-particle.png']
    ][index];
    const pieces = Array.from({ length: index === 1 ? 1 : 3 }, (_, i) =>
      image(group, files[i % files.length], index === 1 ? -42 : i * 6 - 12, index === 1 ? -12 : 0,
        index === 1 ? 84 : 10 + i * 3, index === 1 ? 24 : 11 + i * 3));
    interactionTargets.push({ x: centreX, y: centreY, pieces, group });
  }

  function react(event) {
    if (!running || journey > 0 || (event.type === 'pointermove' && event.pointerType === 'touch')) return;
    if (event.clientY < headerHeight) return;
    const now = performance.now();
    if (now - lastInteraction < 950) return;
    const bounds = field.getBoundingClientRect();
    const mobile = compact.matches;
    const x = (event.clientX - bounds.left) * (mobile ? mobileWidth : 900) / bounds.width;
    const y = (event.clientY - bounds.top) * (mobile ? mobileHeight : 286) / bounds.height;
    const index = interactionTargets.findIndex((target) => Math.hypot(target.x - x, (target.y - y) * .85) < (mobile ? 65 : 48));
    if (index < 0) return;
    lastInteraction = now;
    const { group, pieces } = interactionTargets[index];
    group.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
    for (const [i, piece] of pieces.entries()) {
      const drift = (i - 1) * 21;
      const start = index === 1 ? 'scale(.45)' : 'translate(0,0)';
      const middle = index === 1 ? 'scale(1)' : 'translate(' + drift / 2 + 'px,' + (index === 3 ? 18 : -22 - i * 5) + 'px) rotate(25deg)';
      const end = index === 1 ? 'scale(1.55)' : 'translate(' + (drift + 16) + 'px,' + (index === 3 ? 66 : 22) + 'px) rotate(78deg)';
      piece.animate([{ opacity: 0, transform: start }, { opacity: .8, transform: middle, offset: .28 }, { opacity: 0, transform: end }],
        { duration: 1250 + i * 140, easing: 'ease-out' });
    }
    const nearby = ['wildflower-cluster', 'summer-grass', 'fallen-leaf-pile', 'snowman/snowman'][index];
    const plantDetail = field.querySelector('image[href*="' + nearby + '"]');
    plantReaction?.cancel();
    plantReaction = plantDetail?.animate([{ rotate: '0deg' }, { rotate: index === 3 ? '-3deg' : '5deg' }, { rotate: '0deg' }],
      { duration: 1050, easing: 'ease-in-out' });
  }

  function draw() {
    art.replaceChildren();
    animals.replaceChildren();
    foreground?.remove();
    mobileObserver?.disconnect();
    wandering.length = 0;
    entranceAnimal = true;
    nextAnimal = elapsed;
    mobileWinter = null;
    mobileWinterScenery = null;
    mobileRegions = [];
    interactionTargets = [];
    const mobile = compact.matches;
    const viewBox = mobile ? '0 0 ' + mobileWidth + ' ' + mobileHeight : '0 0 900 286';
    const stage = svg('svg', { viewBox, 'aria-hidden': 'true' }, art);
    const defs = svg('defs', {}, stage);
    const sunlight = svg('radialGradient', { id: 'worlds-sunlight' }, defs);
    const bright = svg('stop', { offset: 0, 'stop-opacity': '.62' }, sunlight);
    bright.style.stopColor = 'var(--worlds-warm-light)';
    svg('stop', { offset: 1, 'stop-opacity': 0 }, sunlight);
    if (mobile) {
      const fade = svg('linearGradient', { id: 'worlds-mobile-fade', x2: '0', y2: '1' }, defs);
      for (const [offset, opacity] of [[0, 0], [.21, 1], [.76, 1], [1, 0]]) {
        svg('stop', { offset, 'stop-color': 'white', 'stop-opacity': opacity }, fade);
      }
      const mask = svg('mask', { id: 'worlds-mobile-mask', maskContentUnits: 'objectBoundingBox' }, defs);
      svg('rect', { width: 1, height: 1, fill: 'url(#worlds-mobile-fade)' }, mask);
    } else {
      plant(svg('g', { class: 'worlds-atmosphere' }, stage), atmosphere);
    }
    const letters = svg('g', { class: 'worlds-letters' }, stage);
    const mobileScenery = mobile ? svg('g', { class: 'worlds-mobile-scenery' }, stage) : null;
    const weatherLayer = svg('g', { class: 'worlds-weather' }, stage);
    for (const [i, name] of seasons.entries()) {
      const maskName = 'worlds-region-' + name;
      const clip = svg('clipPath', { id: maskName }, defs);
      svg('path', { d: boundaries[i] }, clip);
      const glyph = svg('clipPath', { id: 'worlds-glyph-' + name }, defs);
      const outline = paperEdge(glyphs[i], defs);
      svg('path', { d: outline, 'clip-rule': 'evenodd' }, glyph);
      const x = mobile ? letterX(i) : i * 224;
      const y = mobile ? letterY(i) : 24;
      const region = mobile ? svg('g', { class: 'worlds-mobile-region', 'data-season': name }, stage) : letters;
      if (mobile) {
        mobileRegions.push(region);
        const backdrop = image(mobileScenery, 'backgrounds/' + name + '/landscape.webp', 0, y - 49, mobileWidth, 327, 'worlds-mobile-landscape');
        backdrop.setAttribute('mask', 'url(#worlds-mobile-mask)');
        backdrop.setAttribute('preserveAspectRatio', 'xMidYMid slice');
        if (i === 3) {
          mobileWinter = region;
          mobileWinterScenery = backdrop;
          backdrop.classList.add('worlds-mobile-winter-scenery');
        }
        const scenery = svg('g', { transform: 'translate(' + (x - i * 224) + ' ' + (y - 24) + ')' }, region);
        plant(svg('g', { class: 'worlds-atmosphere' }, scenery), atmosphere.filter((entry) => Math.floor(entry[1] / 225) === i));
      }
      const letter = svg('g', { transform: 'translate(' + x + ' ' + y + ')' }, region);
      const reveal = svg('g', { class: 'worlds-season-reveal', 'data-region': name,
        style: '--arrival:' + (240 + i * 135) + 'ms;--entry-x:' + [-18, 5, -5, 17][i] + 'px;--entry-y:' + [12, -15, 18, 6][i] + 'px' }, letter);
      svg('path', { d: outline, 'fill-rule': 'evenodd', class: 'worlds-paper-depth', transform: 'translate(0 3)' }, reveal);
      svg('path', { d: outline, 'fill-rule': 'evenodd', class: 'worlds-glyph-base' }, reveal);
      const fill = svg('g', { 'clip-path': 'url(#worlds-glyph-' + name + ')' }, reveal);
      image(fill, 'backgrounds/' + name + '/landscape.webp', -71, 0, 370, 235).setAttribute('preserveAspectRatio', 'xMidYMid slice');
      image(fill, 'textures/' + name + '-typography.webp', -8, 0, 242, 228, 'worlds-material')
        .setAttribute('preserveAspectRatio', 'xMidYMid slice');
      svg('path', { d: outline, class: 'worlds-glyph-outline' }, reveal);
      const effects = mobile ? svg('g', { transform: 'translate(' + (x - i * 224) + ' ' + (y - 24) + ')' }, region) : weatherLayer;
      if (mobile) plant(svg('g', { class: 'worlds-details' }, effects), details.filter((entry) => Math.max(0, Math.floor(entry[1] / 225)) === i));
      if (i === 1) {
        svg('ellipse', { cx: 385, cy: 61, rx: 109, ry: 101, fill: 'url(#worlds-sunlight)', class: 'worlds-detail worlds-light' }, effects);
        image(effects, 'effects/water-ripples.png', 295, 229, 89, 22, 'worlds-water');
      }
      if (i === 3) {
        image(effects, 'seasons/winter/snowflakes/snow-particle-cluster.png', 710, 45, 12, 9, 'worlds-detail worlds-snow-shed');
      }
      const weather = svg('g', { 'clip-path': 'url(#' + maskName + ')', class: 'worlds-weather ' + ['worlds-petals','worlds-rain','worlds-leaves','worlds-snow'][i] }, effects);
      for (let j = 0; j < (mobile ? 4 : 7); j += 1) {
        const size = i === 1 ? 7 : 8 + j % 4 * 2;
        const particle = image(weather, 'seasons/' + motes[i][j % motes[i].length] + '.webp', i * 225 + 14 + j * 29,
          15 + j % 3 * 44, size, size, 'worlds-particle');
        particle.style.cssText = '--duration:' + (i === 1 ? 3 + j * .21 : 8 + j * .76) + 's;--delay:-' +
          (j * 1.9 + i) + 's;--angle:' + (j * 39) + 'deg;--wind:' + (i === 2 ? 57 : i === 1 ? 8 : 21) + 'px';
      }
      drawInteraction(stage, i, x, y, mobile);
    }
    if (!mobile) {
      plant(svg('g', { class: 'worlds-details' }, stage), details);
      stage.append(weatherLayer);
    }
    foreground = document.createElement('div');
    foreground.className = 'worlds-foreground';
    field.append(foreground);
    const terrain = svg('svg', { viewBox }, foreground);
    if (mobile) {
      for (const [i] of seasons.entries()) {
        const plants = svg('g', { class: 'worlds-details', transform: 'translate(' + (letterX(i) - i * 224) + ' ' + (letterY(i) - 34) + ')' }, terrain);
        plant(plants, banks.filter((entry) => Math.max(0, Math.floor(entry[1] / 225)) === i));
      }
      mobileObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          entry.target.toggleAttribute('data-in-view', entry.isIntersecting);
          if (entry.isIntersecting && running) entry.target.setAttribute('data-arrived', '');
        }
      }, { rootMargin: '-58px 0px -30px', threshold: .12 });
      for (const region of mobileRegions) mobileObserver.observe(region);
      portal.dataset.art = '';
      return;
    }
    const terrainDefs = svg('defs', {}, terrain);
    const terrainMask = svg('mask', { id: 'worlds-bank' }, terrainDefs);
    const bankFade = svg('linearGradient', { id: 'worlds-bank-fade', x2: '0', y2: '1' }, terrainMask.parentNode);
    svg('stop', { offset: '0', 'stop-color': 'white', 'stop-opacity': '0' }, bankFade);
    svg('stop', { offset: '.22', 'stop-color': 'white' }, bankFade);
    svg('stop', { offset: '.74', 'stop-color': 'white' }, bankFade);
    svg('stop', { offset: '1', 'stop-color': 'white', 'stop-opacity': '0' }, bankFade);
    svg('path', { d: 'M0 257Q77 241 135 255T265 254T411 253T543 253T685 255T900 249V298H0Z', fill: 'url(#worlds-bank-fade)' }, terrainMask);
    const bankSides = svg('linearGradient', { id: 'worlds-bank-sides' }, terrainDefs);
    for (const [offset, opacity] of [[0, 0], [.075, 1], [.925, 1], [1, 0]]) {
      svg('stop', { offset, 'stop-color': 'white', 'stop-opacity': opacity }, bankSides);
    }
    const bankMask = svg('mask', { id: 'worlds-bank-edges' }, terrainDefs);
    svg('rect', { width: 900, height: 300, fill: 'url(#worlds-bank-sides)' }, bankMask);
    const bankLayer = svg('g', { mask: 'url(#worlds-bank-edges)' }, terrain);
    const bank = image(bankLayer, 'backgrounds/panorama/landscape.webp', -20, 89, 940, 211);
    bank.setAttribute('preserveAspectRatio', 'none');
    bank.setAttribute('mask', 'url(#worlds-bank)');
    bank.setAttribute('opacity', '.63');
    plant(svg('g', { class: 'worlds-details' }, terrain), banks);
    portal.dataset.art = '';
  }

  function placeActor(slot, index, entering = false) {
    const element = document.createElement('div');
    const species = entering ? entranceSpecies[index] : slot.species[Math.floor(Math.random() * slot.species.length)];
    const mobile = compact.matches;
    const width = actorWidths[species][mobile ? 1 : 0] * Math.min(1, field.clientWidth / (mobile ? 390 : 1200));
    element.className = 'worlds-animal';
    element.dataset.animal = species;
    element.dataset.season = seasons[index];
    element.style.width = width + 'px';
    element.style.height = width * .78 + 'px';
    animals.append(element);
    const speed = portfolioAnimalSpecies[species].speed;
    const actor = { element, species, slot, index, width, entering, age: 0, duration: 9 + 140 / speed + Math.random() * 4,
      pauseStart: .32 + Math.random() * .14, pauseEnd: .61 + Math.random() * .19,
      render: createAnimalSprite(element, species, width) };
    wandering.push(actor);
    paintActor(actor, 0);
  }

  function paintActor(actor, dt) {
    const { species, slot, element, index, width, entering, age, duration, pauseStart, pauseEnd } = actor;
    const progress = age / duration;
    const flight = species === 'bird';
    const moving = progress < pauseStart || progress > pauseEnd;
    const eased = progress < pauseStart ? progress * .5 / pauseStart :
      progress > pauseEnd ? .5 + (progress - pauseEnd) * .5 / (1 - pauseEnd) : .5;
    const firstRun = entering && progress < pauseStart;
    const sway = firstRun ? 1 - Math.pow(1 - progress / pauseStart, 1.65) : .5 - .5 * Math.cos(eased * Math.PI * 2);
    const mobile = compact.matches;
    const relativeX = mobile ? (letterX(index) + 24 + 120 * sway) / mobileWidth : slot.range[0] + (slot.range[1] - slot.range[0]) * sway;
    const x = relativeX * field.clientWidth - width / 2;
    const ground = slot.ground + (mobile ? letterY(index) - 24 : 0) + 4 * Math.sin(sway * Math.PI);
    const landing = flight && progress >= pauseStart - .045 && progress < pauseStart;
    const takeoff = flight && progress > pauseEnd && progress <= pauseEnd + .045;
    const flightHeight = flight && moving ? 142 * (1 - Math.cos(Math.PI * clamp(
      progress < pauseStart ? (pauseStart - progress) / pauseStart : (progress - pauseEnd) / (1 - pauseEnd)
    ))) / 2 : 0;
    const y = (ground - flightHeight) * field.clientHeight / (mobile ? mobileHeight : 286) - width * .78;
    let clip = firstRun ? entranceGaits[species] : moving ? gaits[species] || 'walk' : pauses[species] || 'idle';
    if (flight) {
      if (landing || takeoff) clip = landing ? 'land' : 'take-off';
      else if (!moving) clip = 'idle';
      else if (flightHeight < 84) clip = 'glide';
    }
    actor.render(clip, dt, progress <= pauseEnd ? 1 : -1);
    element.style.opacity = Math.min(1, entering ? 1 : age * 1.4, (duration - age) * 1.15);
    element.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    if (actor.index === 2 && moving) portal.style.setProperty('--autumn-wind', '70px');
    else if (actor.index === 2) portal.style.removeProperty('--autumn-wind');
  }

  function tick(now) {
    frame = 0;
    if (!running) return;
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0;
    last = now;
    elapsed += dt;
    const weather = elapsed % 61;
    portal.toggleAttribute('data-rain', weather > 31 && weather < 39);
    for (let i = wandering.length - 1; i >= 0; i -= 1) {
      const actor = wandering[i];
      actor.age += dt;
      if (actor.age >= actor.duration) {
        actor.element.remove();
        wandering.splice(i, 1);
        if (actor.index === 2) portal.style.removeProperty('--autumn-wind');
      } else {
        paintActor(actor, dt);
      }
    }
    if (elapsed >= nextAnimal) {
      const stageBounds = field.getBoundingClientRect();
      const available = actorSlots.map((slot, i) => i).filter((i) => {
        if (wandering.some((actor) => actor.index === i)) return false;
        if (!compact.matches) return true;
        const ground = stageBounds.top + (letterY(i) + 233) * stageBounds.height / mobileHeight;
        return ground >= headerHeight + 55 && ground <= innerHeight + 20;
      });
      if (available.length && wandering.length < (compact.matches ? 2 : 3)) {
        const index = entranceAnimal ? available[0] : available[Math.floor(Math.random() * available.length)];
        placeActor(actorSlots[index], index, entranceAnimal);
        entranceAnimal = false;
        nextAnimal = elapsed + 12 + Math.random() * 13;
      } else nextAnimal = elapsed + (entranceAnimal ? .15 : 12 + Math.random() * 13);
    }
    frame = requestAnimationFrame(tick);
  }

  function syncMotion() {
    const wasRunning = running;
    running = portalVisible && journey === 0 && !document.hidden && !dossier.open &&
      !reduced.matches && !root.hasAttribute('data-ambient-paused');
    if (running && !wasRunning && !wandering.length) {
      entranceAnimal = true;
      nextAnimal = elapsed;
    }
    portal.toggleAttribute('data-running', running);
    if (running && !frame) frame = requestAnimationFrame(tick);
    if (!running && frame) {
      cancelAnimationFrame(frame);
      frame = last = 0;
      plantReaction?.cancel();
      for (const { pieces } of interactionTargets) for (const piece of pieces) piece.getAnimations().forEach((animation) => animation.cancel());
    }
    if (running && !portal.hasAttribute('data-entered')) portal.dataset.entered = '';
    if (running) {
      for (const region of mobileRegions) {
        if (region.hasAttribute('data-in-view') && !region.hasAttribute('data-arrived')) region.setAttribute('data-arrived', '');
      }
    }
  }

  function measurePortal(mobile, enabled) {
    portal.toggleAttribute('data-zoom', mobile ? enabled : !reduced.matches);
    const height = view.offsetHeight;
    if (mobile) portal.style.setProperty('--mobile-view-height', height + 'px');
    handoff = Math.max(1, mobile ? parseFloat(getComputedStyle(firstProject, '::after').height) || 0 : portal.offsetHeight - 2 * height);
    handoffStart = scrollY + nextChapter.getBoundingClientRect().top - headerHeight;
    measurePending = false;
  }

  function smooth(progress) {
    const value = clamp(progress);
    return value * value * (3 - 2 * value);
  }

  function sampleScroll() {
    scrollFrame = 0;
    const enabled = !reduced.matches && !motionControl.hasAttribute('data-paused');
    const mobile = compact.matches;
    if (measurePending) measurePortal(mobile, enabled);
    const offset = scrollY - handoffStart;
    journey = enabled ? clamp(offset / handoff) : 0;
    const traveling = journey > 0 && journey < 1;
    portal.toggleAttribute('data-travel', traveling);
    portal.toggleAttribute('data-complete', enabled ? journey >= 1 : offset >= 0);
    if (renderedJourney === journey) return;
    renderedJourney = journey;
    const zoom = smooth(journey);
    view.style.opacity = 1 - smooth((journey - .09) / .87);
    heading.style.opacity = 1 - smooth(journey / .46);
    if (mobile) {
      field.style.transform = '';
      const scale = 'scale(' + (1 + zoom * .28) + ')';
      mobileWinter.style.transform = scale;
      mobileWinterScenery.style.transform = scale;
    } else {
      field.style.transform = 'scale(' + (1 + zoom * .62) + ')';
    }
    syncMotion();
  }

  function requestScroll() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(sampleScroll);
  }

  function requestMeasurement() {
    measurePending = true;
    requestScroll();
  }

  draw();
  compact.addEventListener('change', () => {
    draw();
    renderedJourney = -1;
    requestMeasurement();
  });
  document.addEventListener('pointermove', react, { passive: true });
  document.addEventListener('pointerup', (event) => {
    if (event.pointerType !== 'mouse') react(event);
  }, { passive: true });
  const observer = new IntersectionObserver(([entry]) => {
    portalVisible = entry.isIntersecting;
    syncMotion();
  }, { rootMargin: '-65px 0px 0px' });
  observer.observe(view);
  const geometryObserver = new ResizeObserver(requestMeasurement);
  geometryObserver.observe(view);
  geometryObserver.observe(portal.closest('main'));
  addEventListener('scroll', requestScroll, { passive: true });
  addEventListener('resize', requestMeasurement, { passive: true });
  addEventListener('ambientpreferencechange', () => {
    syncMotion();
    requestMeasurement();
  });
  document.addEventListener('visibilitychange', requestScroll);
  reduced.addEventListener('change', requestMeasurement);
  new MutationObserver(syncMotion).observe(dossier, { attributes: true, attributeFilter: ['open'] });
  sampleScroll();
  measure();
})();
