(() => {
  // Time and distance in milliseconds and CSS pixels. Speed scales all species.
  const ANIMAL_CONFIG = {
    spawnMin: 4000,
    spawnMax: 8000,
    maxDesktopAnimals: 6,
    maxMobileAnimals: 4,
    desktopSpawnDuration: 450,
    mobileDropDuration: 650,
    mobileDropHeight: 60,
    movementSpeedMultiplier: 1.0,
    groundPadding: 18
  };
  const typingInterval = .043;
  const opening = document.getElementById('home');
  const identity = document.getElementById('about');
  const roleText = document.getElementById('opening-role-text');
  const openingIcons = [...opening.querySelectorAll('[data-discipline]')];
  const imagePlane = opening.querySelector('.opening-image-plane');
  const openingImages = [...imagePlane.querySelectorAll('img')];
  const openingFoliage = opening.querySelector('.opening-foliage');
  const openingProject = opening.querySelector('figcaption a');
  const openingProjectMeta = opening.querySelector('figcaption span');
  const editor = identity.querySelector('.identity-editor');
  const execute = editor.querySelector('.editor-enter');
  const foreground = identity.querySelector('.identity-activity');
  const output = identity.querySelector('.identity-output');
  const portrait = identity.querySelector('.identity-photo-group');
  const code = [...editor.querySelectorAll('code > span')].slice(0, 3);
  const compact = matchMedia('(max-width: 760px)');
  const pointer = matchMedia('(pointer: fine)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (typeof IntersectionObserver !== 'function') return;

  const roles = [
    ['Frontend Developer', 'code'], ['UI/UX Designer', 'design'], ['Game Developer', 'game'],
    ['Multimedia Computing Student', 'media'], ['Creative Developer', 'interactive'], ['Web Developer', 'code']
  ];
  const openingSlides = [
    { id: 'paw', src: 'images/unity1.jpg', alt: 'Paw Heroes alley puzzle concept board', title: 'Paw Heroes', meta: 'Level concept / In development', href: '#paw-heroes', focus: '31% 25%' },
    { id: 'crafts', src: 'images/sarawakcrafts1.png', alt: 'Sarawak Crafts storefront homepage', title: 'Sarawak Crafts', meta: 'E-commerce web application', href: '#sarawak-crafts', focus: '55% 34%' },
    { id: 'ecosort', src: 'images/ecosort/home.png', alt: 'EcoSort recycling dashboard and waste guide', title: 'EcoSort', meta: 'Android recycling app', href: '#ecosort', focus: '66% 50%' },
    { id: 'sea', src: 'images/deepseacleaner2.jpg', alt: 'Deep Sea Cleaner gameplay', title: 'Deep Sea Cleaner', meta: 'Game development', href: '#deep-sea-cleaner', focus: '48% 35%' }
  ];
  const sequence = ['storefront', 'prototype', 'mouse', 'cat', 'turtle', 'rabbit', 'dog', 'elephant', 'bird'];
  const ordinary = ['mouse', 'cat', 'rabbit', 'dog', 'turtle', 'bird'];
  const species = portfolioAnimalSpecies;

  let homeVisible = false;
  let identityVisible = false;
  let lastFrame = 0;
  let frame = 0;
  let roleIndex = 0;
  let letters = roles[0][0].length;
  let deleting = true;
  let roleWait = 2.15;
  let openingSlide = 0;
  let openingImage = 0;
  let openingSlideWait = 0;
  let openingPointer;
  let sequenceIndex = 0;
  let pendingCommand;
  let worldTime = 0;
  let lastKind = '';
  let encounterDue = '';
  let lastEncounter = 0;
  const cooldowns = new Map();
  let nextCommandAt = 2.7;
  let commandLetters = -1;
  let outputTime = 0;
  let flashTime = 0;
  let worldWidth = 0;
  let spawnX = 0;
  let groundY = 0;
  let previousWorldWidth = 0;
  const animals = [];

  function motionPaused() {
    return reducedMotion.matches || document.hidden ||
      document.documentElement.hasAttribute('data-ambient-paused');
  }

  function refreshClock() {
    const running = !motionPaused() && (homeVisible || identityVisible);
    if (running && !frame) frame = requestAnimationFrame(tick);
    if (!running && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      lastFrame = 0;
    }
    identity.toggleAttribute('data-world-running', running && identityVisible);
    opening.toggleAttribute('data-opening-running', running && homeVisible);
    if (motionPaused() || !identityVisible) {
      portrait.style.removeProperty('--portrait-x');
      portrait.style.removeProperty('--portrait-y');
    }
    if (!running || !homeVisible) {
      imagePlane.style.removeProperty('transform');
      openingFoliage.style.removeProperty('transform');
      openingPointer = undefined;
      roleText.textContent = roles[reducedMotion.matches ? 0 : roleIndex][0];
      highlightDiscipline(reducedMotion.matches ? 0 : roleIndex);
    }
  }

  function highlightDiscipline(index) {
    const discipline = roles[index][1];
    for (const icon of openingIcons) icon.toggleAttribute('data-active', icon.dataset.discipline === discipline);
  }

  function updateRole(dt) {
    roleWait -= dt;
    if (roleWait > 0) return;
    if (deleting && letters === 0) {
      roleIndex = (roleIndex + 1) % roles.length;
      deleting = false;
      highlightDiscipline(roleIndex);
    }
    letters += deleting ? -1 : 1;
    const title = roles[roleIndex][0];
    roleText.textContent = title.slice(0, letters);
    if (!deleting && letters === title.length) {
      deleting = true;
      roleWait = 2.1;
    } else {
      roleWait = deleting ? (letters === 0 ? .32 : .041) : .071;
    }
  }

  function updateOpening(dt) {
    updateRole(dt);
    openingSlideWait += dt;
    if (openingSlideWait >= 8.5) {
      openingSlideWait = 0;
      const index = (openingSlide + 1) % openingSlides.length;
      const slide = openingSlides[index];
      const image = openingImages[1 - openingImage];
      image.src = slide.src;
      image.decode().then(() => {
        if (motionPaused() || !homeVisible) return;
        openingImages[openingImage].removeAttribute('data-current');
        openingImages[openingImage].setAttribute('aria-hidden', 'true');
        image.alt = slide.alt;
        image.dataset.project = slide.id;
        image.style.setProperty('--opening-focus', slide.focus);
        image.removeAttribute('aria-hidden');
        image.setAttribute('data-current', '');
        openingImage = 1 - openingImage;
        openingSlide = index;
        openingProject.href = slide.href;
        openingProject.textContent = slide.title;
        openingProjectMeta.textContent = slide.meta;
      }).catch(() => { openingSlide = index; });
    }
    if (openingPointer) {
      const bounds = opening.getBoundingClientRect();
      const x = (openingPointer.clientX - bounds.left) / bounds.width - .5;
      const y = (openingPointer.clientY - bounds.top) / bounds.height - .5;
      imagePlane.style.transform = 'translate(' + x * -12 + 'px,' + y * -10 + 'px)';
      openingFoliage.style.transform = 'translate(' + x * 24 + 'px,' + y * 18 + 'px)';
      openingPointer = undefined;
    }
  }

  function commandParts(kind) {
    if (kind === 'storefront') return ['interface', '.create', '("storefront");'];
    if (kind === 'prototype') return ['design', '.render', '("prototype");'];
    return ['world', '.spawn', '("' + kind + '");'];
  }

  function random(min, max) {
    return min + Math.random() * (max - min);
  }

  function animalLimit() {
    return compact.matches ? ANIMAL_CONFIG.maxMobileAnimals : ANIMAL_CONFIG.maxDesktopAnimals;
  }

  function chooseCommand() {
    if (sequenceIndex < sequence.length) {
      const kind = sequence[sequenceIndex];
      if (species[kind] && animals.length >= animalLimit()) return null;
      sequenceIndex += 1;
      return kind;
    }

    if (animals.length >= animalLimit()) return null;
    if (encounterDue) {
      const kind = encounterDue;
      encounterDue = '';
      return kind;
    }
    if (worldTime - lastEncounter > 45 && Math.random() < .16) {
      encounterDue = 'cat';
      lastEncounter = worldTime;
      return 'mouse';
    }
    const pool = ordinary.filter((kind) => kind !== lastKind);
    if (worldTime >= (cooldowns.get('elephant') ?? 0) && animals.some((animal) => !animal.traits.impactImmune) && Math.random() < .18) pool.push('elephant');
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function updateCommand(dt, manual = false) {
    if (flashTime > 0) {
      flashTime -= dt;
      if (flashTime <= 0) editor.removeAttribute('data-executing');
    }
    if (outputTime > 0) {
      outputTime -= dt;
      if (outputTime < .32) output.firstElementChild?.setAttribute('data-exiting', '');
      if (outputTime <= 0) output.replaceChildren();
    }
    if (!manual && worldTime < nextCommandAt - 1.35) return;

    if (!pendingCommand) {
      pendingCommand = chooseCommand();
      if (!pendingCommand) {
        if (worldTime >= nextCommandAt) nextCommandAt = worldTime + 1.35;
        return;
      }
    }
    const kind = pendingCommand;
    const parts = commandParts(kind);
    const length = parts.join('').length;
    const count = manual ? length : Math.max(0, length - Math.ceil((nextCommandAt - worldTime) / typingInterval));
    if (count !== commandLetters) {
      commandLetters = count;
      let remaining = count;
      parts.forEach((part, i) => {
        code[i].textContent = part.slice(0, Math.max(0, remaining));
        remaining -= part.length;
      });
    }
    if (count < length) return;

    editor.setAttribute('data-executing', '');
    flashTime = .23;
    if (kind === 'storefront' || kind === 'prototype') {
      showOutput(kind);
    } else {
      spawn(kind);
      const cooldown = species[kind].cooldown;
      if (cooldown) cooldowns.set(kind, worldTime + random(...cooldown));
    }
    lastKind = kind;
    commandLetters = -1;
    pendingCommand = null;
    nextCommandAt = worldTime + (species[kind] ? random(ANIMAL_CONFIG.spawnMin, ANIMAL_CONFIG.spawnMax) / 1000 : 2);
  }

  function showOutput(kind) {
    const frame = document.createElement('div');
    frame.className = 'output-frame';
    frame.dataset.kind = kind;
    if (kind === 'storefront') {
      frame.innerHTML = '<strong>Storefront preview</strong><p>Search the collection</p><img src="images/sarawakcrafts2.png" alt=""><span></span><span></span>';
    } else {
      frame.innerHTML = '<strong>Prototype preview</strong><p>Navigation / content</p><span></span><span></span><span></span>';
    }
    output.replaceChildren(frame);
    outputTime = 2.65;
  }

  function measureWorld() {
    const lab = editor.parentElement;
    lab.style.setProperty('--drop-height', ANIMAL_CONFIG.mobileDropHeight + 'px');
    lab.style.setProperty('--ground-padding', ANIMAL_CONFIG.groundPadding + 'px');
    lab.style.setProperty('--terminal-width', editor.offsetWidth + 'px');
    worldWidth = foreground.clientWidth;
    if (previousWorldWidth && previousWorldWidth !== worldWidth) {
      for (const actor of animals) actor.x *= worldWidth / previousWorldWidth;
    }
    previousWorldWidth = worldWidth;
    groundY = foreground.clientHeight - ANIMAL_CONFIG.groundPadding;
    spawnX = compact.matches ? editor.offsetWidth * .19 : 4;
  }

  function spawn(type) {
    const traits = species[type];
    const element = document.createElement('div');
    element.className = 'world-animal';
    element.dataset.animal = type;
    element.dataset.depth = traits.movement === 'flying' ? 'flying' : 'ground';
    element.dataset.state = 'spawning';
    const width = traits.size * random(.94, 1.09) * (compact.matches ? .78 : 1);
    const height = width * .78;
    const speed = traits.speed * ANIMAL_CONFIG.movementSpeedMultiplier * random(.92, 1.08) * (compact.matches ? .77 : 1);
    element.style.width = width + 'px';
    element.style.height = height + 'px';
    const render = createAnimalSprite(element, type, width);
    const spawnDuration = (compact.matches ? ANIMAL_CONFIG.mobileDropDuration : ANIMAL_CONFIG.desktopSpawnDuration) / 1000;
    const actor = {
      type, traits, element, width, height, speed,
      x: spawnX, render, facing: 1, scareUntil: 0,
      velocity: 0,
      life: 0, until: spawnDuration, spawnDuration, cooldown: 0,
      state: 'spawning', impact: null, alertUntil: 0
    };
    if (motionPaused()) enter(actor, 'idle', 1);
    render(type === 'bird' && !motionPaused() ? 'take-off' : 'idle', 0);
    foreground.append(element);
    paintActor(actor, groundY, !motionPaused() && compact.matches ? ANIMAL_CONFIG.mobileDropHeight : 0);
    animals.push(actor);
  }

  function removeAnimal(index) {
    animals[index].element.remove();
    animals.splice(index, 1);
  }

  function enter(actor, state, duration = 0) {
    actor.state = state;
    actor.until = actor.life + duration;
    actor.element.dataset.state = state;
  }

  function nearby(actor, type, distance) {
    return animals.find((other) => other !== actor && other.type === type &&
      other.state !== 'spawning' && other.state !== 'softLanding' && Math.abs(other.x - actor.x) < distance);
  }

  function broadcastImpact(source) {
    const x = source.x + source.width * .5;
    const y = groundY;
    identity.dispatchEvent(new CustomEvent('identity-ground-impact', { detail: { x, y, source } }));
  }

  identity.addEventListener('identity-ground-impact', ({ detail: { x, y, source } }) => {
    const radius = Math.min(480, worldWidth * .54);
    for (const actor of animals) {
      const distance = Math.abs(actor.x + actor.width * .5 - x);
      if (actor === source || distance > radius || actor.state === 'spawning') continue;
      if (actor.traits.impactImmune) continue;
      if (actor.impact) continue;
      actor.impact = {
        elapsed: 0,
        duration: random(.39, .56),
        height: random(15, 23) / Math.sqrt(actor.traits.mass)
      };
      actor.element.dataset.state = 'impactBounce';
    }
  });

  function personality(actor) {
    const { type, life, state, until } = actor;
    if (state === 'spawning') {
      if (life < until) return;
      if (type === 'elephant') {
        enter(actor, 'landing', .39);
        broadcastImpact(actor);
        return;
      }
      if (type !== 'bird' && compact.matches) enter(actor, 'softLanding', .2);
      else enter(actor, type === 'bird' ? 'flying' : 'walking', 3.8);
      return;
    }
    if (state === 'landing' && life >= until) return enter(actor, 'walking');
    if (state === 'landing') return;
    if (state === 'softLanding') {
      if (life >= until) enter(actor, 'walking');
      return;
    }

    if (type === 'mouse' && state !== 'fleeing' && life >= actor.scareUntil) {
      const cat = nearby(actor, 'cat', compact.matches ? 96 : 148);
      if (cat) {
        actor.cooldown = 1;
        const away = actor.x + actor.width * .5 < cat.x + cat.width * .5 ? -1 : 1;
        actor.facing = away;
        actor.velocity = away * actor.speed * 2;
        actor.scareUntil = life + 4.4;
        enter(actor, 'fleeing', 3);
        actor.alertUntil = actor.life + .54;
        actor.element.setAttribute('data-alert', '');
        if (cat.state === 'walking' && !cat.impact) enter(cat, 'observing', .9);
        return;
      }
    }
    if (type === 'bird') {
      if (state === 'flying' && life >= until) enter(actor, 'gliding', 1.9);
      else if (state === 'gliding' && life >= until) enter(actor, 'birdLanding', .60);
      else if (state === 'birdLanding' && life >= until) enter(actor, 'birdRest', 1.35);
      else if (state === 'birdRest' && life >= until) enter(actor, 'takeoff', .6);
      else if (state === 'takeoff' && life >= until) enter(actor, 'flying', 3.8);
      return;
    }
    if (type === 'dog' && state === 'running' && life >= until) return enter(actor, 'idle', .75);
    if (['sniffing', 'fleeing', 'idle', 'observing', 'resting', 'running'].includes(state) && life >= until) {
      actor.cooldown = 1;
      if (type !== 'cat' && actor.x > 24 && actor.x < worldWidth - 24 && state !== 'fleeing') actor.facing = 1;
      return enter(actor, 'walking');
    }
    if (state !== 'walking' || actor.cooldown) return;
    if (type === 'mouse' && life > 1.32) enter(actor, 'sniffing', 5.8);
    else if (type === 'dog' && life > 2.65) enter(actor, 'running', 1.9);
    else if (type === 'cat' && life > 2.65) enter(actor, Math.random() < .35 ? 'resting' : 'observing', 1.85);
    else if (['turtle', 'elephant', 'rabbit'].includes(type) && life > 2.65) enter(actor, 'idle', .9);
  }

  function clampPosition(value) {
    return Math.max(0, Math.min(1, value));
  }

  function movement(actor) {
    const { state, type, life, until } = actor;
    let velocity = actor.speed;
    let elevation = 0;
    if (state === 'spawning') {
      const progress = clampPosition(life / until);
      elevation = compact.matches ? (type === 'bird' ? 22 + (ANIMAL_CONFIG.mobileDropHeight - 22) * (1 - progress) :
        ANIMAL_CONFIG.mobileDropHeight * (1 - progress * progress)) : 0;
      velocity = compact.matches ? 0 : actor.speed * .42;
    } else if (state === 'softLanding') {
      elevation = Math.sin(Math.PI * (1 - (until - life) / .2)) * 4;
      velocity = 0;
    } else if (type === 'bird') {
      const flight = compact.matches ? 22 : 43;
      const lift = state === 'birdLanding' ? clampPosition((until - life) / .6) :
        state === 'takeoff' ? clampPosition(1 - (until - life) / .6) : state === 'birdRest' ? 0 : 1;
      const departure = compact.matches ? 1 : clampPosition((life - actor.spawnDuration) * 3);
      elevation = departure * lift * (flight + Math.sin(life * 2.2) * 8);
      if (state === 'birdLanding') velocity *= .48;
    }
    if (state === 'fleeing') velocity = type === 'mouse' ? (compact.matches ? 158 : 220) * ANIMAL_CONFIG.movementSpeedMultiplier : actor.speed * 1.75;
    if (state === 'running') velocity *= 1.79;
    if (['sniffing', 'observing', 'resting', 'idle', 'landing', 'birdRest'].includes(state)) velocity = 0;
    velocity *= actor.facing;
    return { velocity, elevation };
  }

  function paintActor(actor, floor, elevation, scale = 1) {
    const vertical = floor - actor.height - elevation;
    const shape = scale === 1 ? '' : ` scale(${2 - scale}, ${scale})`;
    actor.element.style.transform = `translate3d(${actor.x}px, ${vertical}px, 0)${shape}`;
    const materialize = actor.state === 'spawning' && !compact.matches ? clampPosition(actor.life / actor.until * 2.3) : 1;
    actor.element.style.opacity = materialize * clampPosition((worldWidth - actor.x) / 32) * clampPosition((actor.x + actor.width) / 26);
  }

  function moveAnimals(dt) {
    for (let i = animals.length - 1; i >= 0; i -= 1) {
      const actor = animals[i];
      if (actor.impact) {
        const impact = actor.impact;
        impact.elapsed += dt;
        if (impact.elapsed >= impact.duration) {
          actor.impact = null;
          actor.element.dataset.state = actor.state;
        } else {
          const elevation = Math.sin(Math.PI * impact.elapsed / impact.duration) * impact.height;
          actor.render({ rabbit: 'jump', dog: 'playful-jump' }[actor.type] || 'idle', dt, actor.facing);
          paintActor(actor, groundY, elevation);
          continue;
        }
      }

      actor.life += dt;
      if (actor.alertUntil && actor.life >= actor.alertUntil) {
        actor.element.removeAttribute('data-alert');
        actor.alertUntil = 0;
      }
      personality(actor);
      const { velocity, elevation } = movement(actor);
      const acceleration = actor.state === 'fleeing' ? 20 : actor.traits.mass > 3 ? 4.5 : 9;
      actor.velocity += (velocity - actor.velocity) * (1 - Math.exp(-dt * acceleration));
      if (actor.state === 'landing') actor.velocity = 0;
      actor.x += actor.velocity * dt;
      if (actor.x < -actor.width || actor.x > worldWidth + 3 || actor.life > Math.max(32, worldWidth / actor.speed * 1.45)) {
        removeAnimal(i);
      } else {
        const settle = actor.state === 'landing' ? .8 + .2 * (1 - (actor.until - actor.life) / .39) :
          actor.state === 'spawning' && !compact.matches ? .87 + .13 * clampPosition(actor.life / actor.until) : 1;
        actor.render(spriteAction(actor), dt, actor.facing);
        paintActor(actor, groundY, elevation, settle);
      }
    }
  }

  function spriteAction(actor) {
    switch (actor.state) {
      case 'walking': return { turtle: 'slow-walk', elephant: 'heavy-walk', rabbit: 'hop' }[actor.type] || 'walk';
      case 'fleeing':
      case 'running': return 'run';
      case 'observing': return 'look-around';
      case 'idle': return actor.type === 'dog' ? 'tail-wag' : 'idle';
      case 'resting': return actor.until - actor.life > 1.25 ? 'sit' : 'sleep';
      case 'sniffing': return 'sniff';
      case 'flying': return 'fly';
      case 'gliding': return 'glide';
      case 'birdLanding': return 'land';
      case 'takeoff': return 'take-off';
      case 'spawning': return actor.type === 'bird' ? 'take-off' : 'idle';
      default: return 'idle';
    }
  }

  function tick(now) {
    const dt = lastFrame ? Math.min(.05, (now - lastFrame) / 1000) : 0;
    lastFrame = now;
    if (homeVisible) updateOpening(dt);
    if (identityVisible) {
      worldTime += dt;
      updateCommand(dt);
      moveAnimals(dt);
    }
    frame = requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.target === opening) homeVisible = entry.isIntersecting;
      else identityVisible = entry.isIntersecting;
    }
    refreshClock();
  }, { rootMargin: '-30px 0px -5% 0px' });
  observer.observe(opening);
  observer.observe(identity);
  addEventListener('ambientpreferencechange', refreshClock);
  document.addEventListener('visibilitychange', refreshClock);
  reducedMotion.addEventListener('change', refreshClock);
  if (typeof ResizeObserver === 'function') new ResizeObserver(measureWorld).observe(identity);
  else addEventListener('resize', measureWorld, { passive: true });
  measureWorld();
  execute.hidden = false;
  execute.addEventListener('click', () => {
    if (animals.some((actor) => actor.state === 'spawning')) return;
    if (!pendingCommand && animals.length >= animalLimit()) return;
    updateCommand(0, true);
  });

  opening.addEventListener('pointermove', (event) => {
    if (pointer.matches && event.pointerType === 'mouse' && !motionPaused()) openingPointer = event;
  }, { passive: true });
  opening.addEventListener('pointerleave', () => {
    openingPointer = undefined;
    imagePlane.style.removeProperty('transform');
    openingFoliage.style.removeProperty('transform');
  });

  identity.addEventListener('pointermove', (event) => {
    if (!pointer.matches || motionPaused() || event.pointerType !== 'mouse') return;
    const bounds = identity.getBoundingClientRect();
    portrait.style.setProperty('--portrait-x', (8 * ((event.clientX - bounds.left) / bounds.width - .5)) + 'px');
    portrait.style.setProperty('--portrait-y', (8 * ((event.clientY - bounds.top) / bounds.height - .5)) + 'px');
  }, { passive: true });
  identity.addEventListener('pointerleave', () => {
    portrait.style.removeProperty('--portrait-x');
    portrait.style.removeProperty('--portrait-y');
  });
})();
