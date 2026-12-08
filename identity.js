(() => {
  const opening = document.getElementById('home');
  const identity = document.getElementById('about');
  const roleText = document.getElementById('opening-role-text');
  const editor = identity.querySelector('.identity-editor');
  const foreground = identity.querySelector('.identity-world-front');
  const background = identity.querySelector('.identity-world-back');
  const output = identity.querySelector('.identity-output');
  const portrait = identity.querySelector('.identity-photo-group');
  const introduction = identity.querySelector('.identity-copy');
  const code = [...editor.querySelectorAll('code > span')].slice(0, 3);
  const compact = matchMedia('(max-width: 760px)');
  const pointer = matchMedia('(pointer: fine)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (typeof IntersectionObserver !== 'function') return;

  const roles = ['Frontend Developer', 'Web Developer', 'UI/UX Designer', 'Multimedia Computing Student', 'Game Developer'];
  const sequence = ['storefront', 'mouse', 'cat', 'turtle', 'duck', 'gorilla', 'elephant', 'prototype', 'bird'];
  const ordinary = ['mouse', 'cat', 'rabbit', 'dog', 'duck', 'turtle', 'bird', 'squirrel', 'hedgehog'];
  const species = {
    mouse: { size: 32, speed: 60, body: '#b39b89', shade: '#51423d', eye: [45, 25], mass: .55, gait: 290 },
    cat: { size: 48, speed: 48, body: '#cb925d', shade: '#6d482f', eye: [43, 21], mass: 1.2, gait: 430 },
    rabbit: { size: 43, speed: 90, body: '#d8c5ac', shade: '#685c56', eye: [43, 22], mass: .8, gait: 320 },
    dog: { size: 56, speed: 75, body: '#c5a17e', shade: '#664a38', eye: [45, 23], mass: 1.7, gait: 390 },
    duck: { size: 40, speed: 35, body: '#d8b66f', shade: '#75572f', eye: [42, 21], mass: .85, gait: 470 },
    duckling: { size: 25, speed: 35, body: '#ebce88', shade: '#84623a', eye: [42, 21], mass: .5, gait: 310 },
    turtle: { size: 37, speed: 15, body: '#a3a77c', shade: '#475947', eye: [48, 29], mass: 1.6, gait: 680 },
    squirrel: { size: 43, speed: 110, body: '#b87951', shade: '#683f32', eye: [44, 21], mass: .7, gait: 280 },
    hedgehog: { size: 35, speed: 28, body: '#c3ab93', shade: '#5f4d42', eye: [47, 29], mass: .9, gait: 510 },
    bird: { size: 36, speed: 130, body: '#96a9a5', shade: '#465e5e', eye: [43, 24], mass: .45, gait: 320, movement: 'flying', impactImmune: true },
    elephant: { size: 86, speed: 24, body: '#9da39f', shade: '#4b5655', eye: [45, 23], mass: 4.4, gait: 780, impactImmune: true, cooldown: [35, 60] },
    gorilla: { size: 66, speed: 40, body: '#877e76', shade: '#3f3937', eye: [44, 22], mass: 3.2, gait: 630, impactImmune: true, cooldown: [20, 40] }
  };

  let homeVisible = false;
  let identityVisible = false;
  let lastFrame = 0;
  let frame = 0;
  let roleIndex = 0;
  let letters = roles[0].length;
  let deleting = true;
  let roleWait = 1.65;
  let sequenceIndex = 0;
  let pendingCommand;
  let curatedCommand = false;
  let worldTime = 0;
  let lastKind = '';
  let encounterDue = '';
  let lastEncounter = 0;
  const cooldowns = new Map();
  let commandLetters = 0;
  let commandWait = 1.55;
  let outputTime = 0;
  let flashTime = 0;
  let worldWidth = 0;
  let spawnX = 0;
  let spawnY = 0;
  let portraitBottom = 0;
  let textBottom = 0;
  let portraitHeight = 0;
  let textLeft = 0;
  let previousWorldWidth = 0;
  const animals = [];
  const accents = [];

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
    if (motionPaused() || !identityVisible) {
      portrait.style.removeProperty('--portrait-x');
      portrait.style.removeProperty('--portrait-y');
    }
    if (reducedMotion.matches) roleText.textContent = roles[0];
  }

  function updateRole(dt) {
    roleWait -= dt;
    if (roleWait > 0) return;
    if (deleting && letters === 0) {
      roleIndex = (roleIndex + 1) % roles.length;
      deleting = false;
    }
    letters += deleting ? -1 : 1;
    roleText.textContent = roles[roleIndex].slice(0, letters);
    if (!deleting && letters === roles[roleIndex].length) {
      deleting = true;
      roleWait = 1.35;
    } else {
      roleWait = deleting ? (letters === 0 ? .24 : .041) : .071;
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
    return compact.matches ? 3 : 6;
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
    if (worldTime >= (cooldowns.get('gorilla') ?? 0) && Math.random() < .16) pool.push('gorilla');
    if (worldTime >= (cooldowns.get('elephant') ?? 0) && animals.some((animal) => !animal.traits.impactImmune) && Math.random() < .18) pool.push('elephant');
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function updateCommand(dt) {
    if (flashTime > 0) {
      flashTime -= dt;
      if (flashTime <= 0) editor.removeAttribute('data-executing');
    }
    if (outputTime > 0) {
      outputTime -= dt;
      if (outputTime < .32) output.firstElementChild?.setAttribute('data-exiting', '');
      if (outputTime <= 0) output.replaceChildren();
    }
    commandWait -= dt;
    if (commandWait > 0) return;

    if (!pendingCommand) {
      curatedCommand = sequenceIndex < sequence.length;
      pendingCommand = chooseCommand();
      if (!pendingCommand) {
        commandWait = .85;
        return;
      }
    }
    const kind = pendingCommand;
    const parts = commandParts(kind);
    const length = parts.join('').length;
    commandLetters += 1;
    let remaining = commandLetters;
    parts.forEach((part, i) => {
      code[i].textContent = part.slice(0, Math.max(0, remaining));
      remaining -= part.length;
    });
    if (commandLetters < length) {
      commandWait = .043;
      return;
    }

    editor.setAttribute('data-executing', '');
    flashTime = .23;
    emitAccents();
    if (kind === 'storefront' || kind === 'prototype') {
      showOutput(kind);
    } else {
      const usesForeground = curatedCommand || ['mouse', 'cat', 'elephant', 'gorilla'].includes(kind);
      const lane = usesForeground || Math.random() >= .36 ? 'front' : 'back';
      spawn(kind, lane);
      if (kind === 'duck' && !curatedCommand && animals.length < animalLimit() && Math.random() < .45) spawn('duckling', lane);
      const cooldown = species[kind].cooldown;
      if (cooldown) cooldowns.set(kind, worldTime + random(...cooldown));
    }
    lastKind = kind;
    commandLetters = 0;
    pendingCommand = null;
    commandWait = (kind === 'mouse' && (curatedCommand || encounterDue)) ? 4.05 : random(3.68, 6.95); //summon time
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

  function animalDrawing(type, palette) {
    const { body, shade, eye: [eyeX, eyeY] } = palette;
    const pale = '#f7e6c2';
    if (type === 'elephant') {
      return `<svg class="animal-svg" aria-hidden="true" viewBox="0 0 78 57" fill="${body}" stroke="${shade}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
        <path class="animal-tail" d="M17 34Q7 31 6 40" fill="none"/>
        <path class="animal-foot" d="M20 43L18 54H28L32 44Z"/>
        <path class="animal-foot" d="M43 42L45 54H55L55 42Z"/>
        <ellipse cx="35" cy="32" rx="24" ry="20"/>
        <path d="M48 17Q65 14 69 29L69 39Q63 44 54 39Z"/>
        <ellipse class="animal-ear" cx="48" cy="30" rx="11" ry="14" fill="#b9b6ab"/>
        <path class="animal-trunk" d="M68 32Q64 41 67 46Q70 50 73 45L75 47Q72 55 65 52Q59 50 61 36"/>
        <circle cx="62" cy="26" r="1.55" fill="${shade}" stroke="none"/>
      </svg>`;
    }
    if (type === 'gorilla') {
      return `<svg class="animal-svg" aria-hidden="true" viewBox="0 0 72 55" fill="${body}" stroke="${shade}" stroke-width="1.65" stroke-linejoin="round">
        <path class="animal-foot" d="M21 41L14 52H25L31 43Z"/>
        <path class="animal-foot" d="M35 40L33 50H44L48 41Z"/>
        <path d="M11 38Q12 19 31 15Q46 9 55 26Q56 47 34 48Q19 51 11 38Z"/>
        <path class="animal-knuckle" d="M45 25Q57 26 59 42L64 48Q65 53 57 53H48Q45 42 42 35Z"/>
        <ellipse cx="53" cy="24" rx="13" ry="13"/>
        <path d="M52 22Q62 18 65 25Q64 35 55 36Q50 32 51 27Z" fill="#b9a99a"/>
        <circle cx="61" cy="24" r="1.55" fill="${shade}" stroke="none"/>
        <path d="M59 30Q61 31 63 29" fill="none"/>
      </svg>`;
    }
    const tail = {
      mouse: '<path class="animal-tail" d="M18 33C7 31 8 22 2 25" fill="none" stroke-width="2.2"/>',
      cat: '<path class="animal-tail" d="M19 31C7 28 4 12 10 12" fill="none" stroke-width="4"/>',
      dog: '<path class="animal-tail" d="M19 28Q9 26 5 18" fill="none" stroke-width="5"/>',
      rabbit: '<circle cx="15" cy="32" r="6"/>',
      squirrel: '<path class="animal-tail" d="M19 33C1 33 2 12 14 10C25 8 23 22 14 20C13 25 19 26 24 28Z"/>',
      bird: '<path d="M19 30L8 22L13 35Z"/>',
      duck: '<path d="M19 32L10 25L11 36Z"/>',
      duckling: '<path d="M19 32L10 25L11 36Z"/>'
    }[type] || '';
    const ears = {
      mouse: '<circle class="animal-ear" cx="38" cy="22" r="6"/>',
      cat: '<path class="animal-ear" d="M33 20L34 9L42 16L49 10L50 22Z"/>',
      rabbit: '<path class="animal-ear" d="M35 20C29 7 33 1 36 3L43 17M42 18C40 5 44 1 47 4L48 20"/>',
      dog: '<path class="animal-ear" d="M39 17Q29 16 34 32Q39 37 43 22Z" fill="' + shade + '"/>',
      squirrel: '<path class="animal-ear" d="M34 20L38 10L44 20Z"/>'
    }[type] || '';
    const head = type === 'turtle' || type === 'hedgehog' ?
      '<ellipse cx="44" cy="31" rx="9" ry="7"/>' :
      '<ellipse cx="41" cy="24" rx="12" ry="10"/>';
    const beak = ['duck', 'duckling', 'bird'].includes(type) ? '<path d="M50 24L59 27L50 30Z" fill="#c28554"/>' : '';
    const special = {
      turtle: '<path d="M12 34Q13 16 31 17Q44 18 47 34Z" fill="#768574"/><path d="M19 32L24 24L32 21L39 31M24 24L34 31" fill="none" stroke-width="1.2"/>',
      hedgehog: '<path d="M11 34L12 24L16 25L18 17L23 21L28 16L32 20L39 19L44 32Z" fill="' + shade + '"/>',
      bird: '<path class="animal-wing" d="M29 28Q14 10 11 12Q12 30 24 34Z" fill="' + pale + '"/>',
      duck: '<path d="M20 32Q29 25 36 32Q34 38 24 36Z" fill="' + pale + '"/>'
    }[type] || '';
    return `<svg class="animal-svg" aria-hidden="true" viewBox="0 0 62 46" fill="${body}" stroke="${shade}" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round">
      ${tail}<path class="animal-foot" d="M22 37L21 42L27 42" fill="none" stroke-width="2.5"/>
      <path class="animal-foot" d="M37 37L38 42L44 42" fill="none" stroke-width="2.5"/>
      <ellipse cx="29" cy="33" rx="18" ry="10"/>${special}
      <g class="animal-head">${head}${ears}${beak}<circle cx="${eyeX}" cy="${eyeY}" r="1.45" fill="${shade}" stroke="none"/></g>
    </svg>`;
  }

  function measureWorld() {
    const stage = identity.getBoundingClientRect();
    const photo = portrait.parentElement.getBoundingClientRect();
    const text = introduction.getBoundingClientRect();
    const editorBox = editor.getBoundingClientRect();
    worldWidth = identity.clientWidth;
    if (previousWorldWidth && previousWorldWidth !== worldWidth) {
      for (const actor of animals) actor.x *= worldWidth / previousWorldWidth;
    }
    previousWorldWidth = worldWidth;
    spawnX = editorBox.left - stage.left + editorBox.width * (compact.matches ? .21 : .29);
    spawnY = editorBox.top - stage.top + 10;
    portraitHeight = photo.height;
    portraitBottom = photo.bottom - stage.top;
    textLeft = text.left - stage.left;
    textBottom = text.bottom - stage.top;
  }

  function groundAt(actor) {
    const back = actor.lane === 'back';
    const localFloor = portraitBottom - (back ? Math.min(39, portraitHeight * .15) : 7);
    if (compact.matches) return localFloor;
    const approach = clampPosition((actor.x + actor.width - textLeft + 72) / 72);
    return localFloor + approach * (Math.max(localFloor, textBottom + actor.height + 13) - localFloor);
  }

  function spawn(type, lane) {
    const traits = species[type];
    const element = document.createElement('div');
    element.className = 'world-animal';
    element.dataset.animal = type;
    element.dataset.depth = traits.movement === 'flying' ? 'flying' : lane;
    element.dataset.state = 'spawning';
    element.innerHTML = animalDrawing(type, traits);
    const width = traits.size * random(.94, 1.09) * (compact.matches ? .78 : 1);
    const height = width * (type === 'elephant' || type === 'gorilla' ? .75 : .742);
    const speed = traits.speed * random(.92, 1.08) * (compact.matches ? .77 : 1);
    element.style.width = width + 'px';
    element.style.setProperty('--gait', traits.gait + 'ms');
    const actor = {
      type, traits, lane, element, width, height, speed,
      x: spawnX - (type === 'duckling' ? 14 : 0),
      originY: spawnY, velocity: speed * .42,
      life: 0, until: type === 'elephant' ? .81 : .48, cooldown: 0,
      state: 'spawning', impact: null, observesUntil: 0, alertUntil: 0
    };
    element.style.transform = `translate3d(${actor.x}px, ${actor.originY - height}px, 0)`;
    (lane === 'back' ? background : foreground).append(element);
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
    if (state !== 'idle') actor.element.removeAttribute('data-gesture');
  }

  function nearby(actor, type, distance) {
    return animals.find((other) => other !== actor && other.type === type &&
      other.lane === actor.lane && other.state !== 'spawning' && Math.abs(other.x - actor.x) < distance);
  }

  function broadcastImpact(source) {
    const x = source.x + source.width * .5;
    const y = groundAt(source);
    addAccent('world-ripple', x, y, .68);
    identity.dispatchEvent(new CustomEvent('identity-ground-impact', { detail: { x, y, source } }));
  }

  identity.addEventListener('identity-ground-impact', ({ detail: { x, y, source } }) => {
    const radius = Math.min(480, worldWidth * .54);
    for (const actor of animals) {
      const distance = Math.abs(actor.x + actor.width * .5 - x);
      if (actor === source || distance > radius || Math.abs(groundAt(actor) - y) > 68 || actor.state === 'spawning') continue;
      if (actor.traits.impactImmune || actor.traits.movement === 'flying') {
        if (actor.type === 'gorilla') {
          actor.observesUntil = worldTime + .5;
          actor.element.setAttribute('data-observing', '');
        }
        continue;
      }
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
      enter(actor, actor.traits.movement === 'flying' ? 'flying' : 'walking');
      return;
    }
    if (state === 'landing' && life >= until) return enter(actor, 'walking');
    if (state === 'landing') return;

    if (type === 'mouse' && actor.cooldown === 0) {
      const cat = nearby(actor, 'cat', compact.matches ? 96 : 148);
      if (cat) {
        actor.cooldown = 1;
        actor.velocity = Math.max(actor.velocity, actor.speed * 2);
        enter(actor, 'fleeing', 3);
        actor.alertUntil = actor.life + .54;
        actor.element.setAttribute('data-alert', '');
        if (!cat.impact) enter(cat, 'chasing', 1.35);
        return;
      }
    }
    if (state === 'sniffing' && life >= until) return enter(actor, 'eating', 6.1);
    if (['eating', 'fleeing', 'chasing', 'idle', 'curling'].includes(state) && life >= until) {
      actor.cooldown = Math.max(actor.cooldown, 1);
      return enter(actor, 'walking');
    }
    if (state !== 'walking' || actor.cooldown) return;
    if (type === 'mouse' && life > 1.32) {
      enter(actor, 'sniffing', .54);
      dropCrumb(actor.x + actor.width * .8, groundAt(actor));
    } else if (type === 'cat' && nearby(actor, 'dog', 59)) {
      enter(actor, 'fleeing', .8);
      actor.cooldown = 1;
    } else if (type === 'hedgehog' && (nearby(actor, 'rabbit', 79) || life > 2.1)) {
      enter(actor, 'curling', .68);
      actor.cooldown = 1;
    } else if (['turtle', 'squirrel', 'dog', 'gorilla', 'elephant'].includes(type) && life > 2.65) {
      if (type === 'squirrel') dropCrumb(actor.x + actor.width * .8, groundAt(actor));
      enter(actor, 'idle', type === 'turtle' ? .78 : .57);
      if (type === 'gorilla' && Math.random() < .22) actor.element.setAttribute('data-gesture', '');
      actor.cooldown = 1;
    }
  }

  function clampPosition(value) {
    return Math.max(0, Math.min(1, value));
  }

  function movement(actor, floor) {
    const { state, type, life, until } = actor;
    let velocity = actor.speed;
    let elevation = 0;
    if (state === 'spawning') {
      const progress = clampPosition(life / until);
      const arc = Math.sin(progress * Math.PI) * (type === 'elephant' ? 36 : 27);
      elevation = (floor - actor.originY) * (1 - progress) + arc;
      velocity *= .58;
    } else if (type === 'bird') {
      const flightAge = life - .48;
      elevation = Math.min(1, flightAge * 3) * (Math.min(54, portraitHeight * .2) + Math.sin(life * 2.2) * 11);
    } else if (type === 'rabbit' && state === 'walking') {
      elevation = Math.abs(Math.sin(life * 8)) * 13;
    } else if (type.startsWith('duck') && state === 'walking') {
      elevation = Math.abs(Math.sin(life * 7)) * 3;
    }
    if (type === 'duckling') {
      const mother = nearby(actor, 'duck', 120);
      if (mother) velocity = Math.max(12, mother.velocity + (mother.x - actor.x - 24) * 3);
    }
    if (state === 'fleeing') velocity = type === 'mouse' ? (compact.matches ? 158 : 220) : actor.speed * 1.75;
    if (state === 'chasing') velocity *= 1.79;
    if (['sniffing', 'eating', 'idle', 'curling', 'landing'].includes(state)) velocity = 0;
    return { velocity, elevation };
  }

  function paintActor(actor, floor, elevation, scale = 1) {
    const vertical = floor - actor.height - elevation;
    const shape = scale === 1 ? '' : ` scale(${2 - scale}, ${scale})`;
    actor.element.style.transform = `translate3d(${actor.x}px, ${vertical}px, 0)${shape}`;
    actor.element.style.opacity = clampPosition((worldWidth - actor.x) / 28);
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
          paintActor(actor, groundAt(actor), elevation);
          continue;
        }
      }

      actor.life += dt;
      if (actor.alertUntil && actor.life >= actor.alertUntil) {
        actor.element.removeAttribute('data-alert');
        actor.alertUntil = 0;
      }
      if (actor.observesUntil && actor.observesUntil <= worldTime) {
        actor.element.removeAttribute('data-observing');
        actor.observesUntil = 0;
      }
      personality(actor);
      const { velocity, elevation } = movement(actor, groundAt(actor));
      const acceleration = actor.state === 'fleeing' ? 20 : actor.traits.mass > 3 ? 4.5 : 9;
      actor.velocity += (velocity - actor.velocity) * (1 - Math.exp(-dt * acceleration));
      if (actor.state === 'landing') actor.velocity = 0;
      actor.x += actor.velocity * dt;
      if (actor.x > worldWidth + 3 || actor.life > Math.max(32, worldWidth / actor.speed * 1.45)) {
        removeAnimal(i);
      } else {
        const settle = actor.state === 'landing' ? .8 + .2 * (1 - (actor.until - actor.life) / .39) : 1;
        paintActor(actor, groundAt(actor), elevation, settle);
      }
    }
  }

  function addAccent(className, x, y, life, content = '') {
    const element = document.createElement('span');
    element.className = className;
    element.textContent = content;
    foreground.append(element);
    accents.push({ element, x, y, life, elapsed: 0 });
  }

  function emitAccents() {
    for (let i = 0; i < 3; i += 1) {
      addAccent('world-spark', spawnX + 7 * i, spawnY + i * 4, .6, ['{', '*', '}'][i]);
    }
  }

  function dropCrumb(x, y) {
    addAccent('world-crumb', x, y - 3, 1.3);
    addAccent('world-crumb', x + 7, y - 5, 1.1);
  }

  function moveAccents(dt) {
    for (let i = accents.length - 1; i >= 0; i -= 1) {
      const accent = accents[i];
      accent.elapsed += dt;
      if (accent.elapsed >= accent.life) {
        accent.element.remove();
        accents.splice(i, 1);
        continue;
      }
      const progress = accent.elapsed / accent.life;
      const drift = accent.element.className === 'world-spark' ? progress : 0;
      const scale = accent.element.className === 'world-ripple' ? ` scale(${.35 + progress * 2.9})` : '';
      accent.element.style.opacity = 1 - progress;
      accent.element.style.transform = `translate3d(${accent.x + drift * 14}px, ${accent.y - drift * 18}px, 0)${scale}`;
    }
  }

  function tick(now) {
    const dt = lastFrame ? Math.min(.05, (now - lastFrame) / 1000) : 0;
    lastFrame = now;
    if (homeVisible) updateRole(dt);
    if (identityVisible) {
      worldTime += dt;
      updateCommand(dt);
      moveAnimals(dt);
      moveAccents(dt);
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
