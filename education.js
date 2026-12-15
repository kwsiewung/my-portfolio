(() => {
  const education = document.querySelector('#education');
  const stage = education.querySelector('.education-stage');
  const controls = education.querySelector('.education-controls');
  const buttons = [...controls.querySelectorAll('[data-education-scene]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 899px)');
  if (!CSS.supports('clip-path', 'polygon(0 0, 100% 0, 100% 100%)')) return;

  const scenes = [...stage.querySelectorAll('.education-chapter')].map(chapter => {
    const photo = chapter.querySelector('.education-photo');
    const original = photo.querySelector('img');
    chapter.style.setProperty('--edu-source', 'url("' + original.src + '")');
    const makeLayer = name => {
      const layer = document.createElement('div');
      layer.className = 'education-layer ' + name;
      const picture = document.createElement('div');
      picture.className = 'education-picture';
      layer.append(picture);
      return { layer, picture };
    };
    const dark = makeLayer('education-shadow');
    const bright = makeLayer('education-highlight');
    const duplicate = original.cloneNode();
    duplicate.alt = '';
    duplicate.setAttribute('aria-hidden', 'true');
    bright.layer.setAttribute('aria-hidden', 'true');
    bright.picture.append(duplicate);
    dark.picture.append(original);
    const outline = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    outline.setAttribute('class', 'education-outline');
    outline.setAttribute('aria-hidden', 'true');
    outline.setAttribute('viewBox', '0 0 100 100');
    outline.setAttribute('preserveAspectRatio', 'none');
    outline.innerHTML = '<polygon fill="none" stroke="#e2c68f" vector-effect="non-scaling-stroke"/><polyline fill="none" stroke="#f8efdf" vector-effect="non-scaling-stroke"/>';
    photo.prepend(dark.layer, bright.layer, outline);
    return {
      chapter, original, dark, bright, outline,
      label: chapter.querySelector('.education-chapter-label'),
      logo: chapter.querySelector('.education-logo'),
      lines: [...chapter.querySelectorAll('h3 span')],
      details: chapter.querySelector('.education-details'),
      cgpa: chapter.querySelector('.education-cgpa')
    };
  });

  const desktop = { reveal: 3500, hold: 4200, wipe: 1200 };
  const mobile = { reveal: 2700, hold: 3500, wipe: 950 };
  let timing = compact.matches ? mobile : desktop;
  let elapsed = 0;
  let last = null;
  let frame = 0;
  let timer = 0;
  let holdDeadline = 0;
  let visible = false;
  let ready = false;
  let active = 0;
  let current = 0;
  let automatic = false;
  let started = false;
  let slant = 14;
  const mix = (a, b, t) => a + (b - a) * t;
  const range = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const out = (t, a, b) => 1 - (1 - range(t, a, b)) ** 3;
  function smooth(t, a, b) {
    const x = range(t, a, b);
    return x * x * (3 - 2 * x);
  }

  function paintScene(index, p, exit = 0) {
    const scene = scenes[index];
    const direction = index ? 1 : -1;
    const small = compact.matches;
    const sweep = out(p, .135, .62);
    const settle = smooth(p, .43, .75) * (1 - exit);
    const logo = out(p, .49, .82);
    const destination = small ? (index ? 47 : 54) : (index ? 29 : 72);
    const center = mix(index ? 110 : -10, destination, sweep) - direction * exit * 36;
    const width = small ? 64 : 42;
    const left = center - width / 2;
    const right = center + width / 2;
    const end = small ? scene.highlightEnd ?? 100 : 100;
    const polygon = (a, b, y1, y2) => {
      const shift = slant * (.5 - end / 100);
      return [[a + slant / 2, y1], [b + slant / 2, y1], [b + shift, y2], [a + shift, y2]];
    };
    scene.bright.layer.style.clipPath = 'polygon(' +
      polygon(left, right, 0, end).map(([x, y]) => x + '% ' + y + '%').join(',') + ')';
    scene.dark.layer.style.clipPath = 'inset(' + settle * 8 + '% 0)';
    scene.dark.picture.style.transform = 'scale(' + mix(1, .978, settle) + ')';
    scene.bright.picture.style.transform = 'scale(' + mix(1, 1.028, settle) + ')';
    scene.dark.layer.style.opacity = .68 + .32 * out(p, 0, .18);
    scene.outline.style.opacity = settle * .53;
    const [main, accent] = scene.outline.children;
    main.setAttribute('points', polygon(left - .6, right + .6, 1, small ? end : 99).join(' '));
    const [, top, bottom] = polygon(left, right + 1.2, 2.5, small ? end : 97.5);
    accent.setAttribute('points', [[top[0] - 3, top[1]], top, bottom, [bottom[0] - 3, bottom[1]]].join(' '));

    scene.label.style.opacity = out(p, .48, .7) * (1 - exit);
    scene.logo.style.opacity = logo * (1 - exit);
    scene.logo.style.setProperty('--logo-light-x', direction * 46 * (1 - smooth(p, .49, .82)) + '%');
    const distance = small ? 42 : 88;
    scene.logo.style.transform = 'translateX(' + (direction * distance * (1 - logo + exit)) +
      'px) scale(' + mix(1.16, 1, logo) + ')';
    scene.logo.style.filter = logo === 1 ? '' : 'blur(' + mix(3, 0, logo) + 'px)';
    scene.lines.forEach((line, i) => {
      const reveal = out(p, .59 + i * .065, .83 + i * .055);
      const crop = Math.max(1 - reveal, exit) * 100;
      line.style.clipPath = crop === 0 ? '' : index
        ? 'inset(-.25em -.08em -.32em ' + crop + '%)'
        : 'inset(-.25em ' + crop + '% -.32em -.08em)';
      line.style.transform = 'translateX(' + direction * (1 - reveal + exit) * (small ? 23 : 48) + 'px)';
    });
    const details = out(p, .74, .96);
    scene.details.style.opacity = details * (1 - exit) ** 2;
    scene.details.style.transform = 'translateX(' + direction * ((1 - details) * 13 + exit * 13) + 'px)';
    scene.cgpa.style.opacity = out(p, .88, 1);
  }

  function setActive(index) {
    active = index;
    scenes.forEach(({ chapter }, i) => { chapter.inert = i !== index; });
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }

  function show(index) {
    setActive(index);
    scenes.forEach(({ chapter }, i) => {
      chapter.style.visibility = index === i ? 'visible' : 'hidden';
      chapter.style.clipPath = '';
      chapter.style.zIndex = '';
    });
    paintScene(index, 1);
  }

  function stopClock() {
    if (timer) elapsed = timing.reveal + timing.hold - Math.max(0, holdDeadline - performance.now());
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    frame = timer = 0;
    last = null;
  }

  function motionAllowed() {
    return !reduced.matches && !document.querySelector('.motion-toggle')?.hasAttribute('data-paused');
  }

  function schedule() {
    if (automatic && visible && !document.hidden && !frame && !timer) frame = requestAnimationFrame(tick);
  }

  function tick(now) {
    frame = 0;
    if (!automatic || !visible || document.hidden) return;
    if (last !== null) elapsed += now - last;
    last = now;
    const change = timing.reveal + timing.hold;
    const next = 1 - current;
    if (elapsed < timing.reveal) {
      paintScene(current, elapsed / timing.reveal);
    } else if (elapsed < change) {
      show(current);
      const wait = change - elapsed;
      holdDeadline = performance.now() + wait;
      timer = setTimeout(() => {
        timer = 0;
        elapsed = change;
        last = null;
        schedule();
      }, wait);
      return;
    } else if (elapsed < change + timing.wipe) {
      const progress = range(elapsed, change, change + timing.wipe);
      const mask = smooth(progress, .14, .96);
      const edge = mix(100 + slant, 0, mask);
      const entering = scenes[next].chapter;
      entering.style.visibility = 'visible';
      entering.style.zIndex = '1';
      const upper = Math.min(100, edge);
      const lower = Math.max(0, edge - slant);
      entering.style.clipPath = next
        ? 'polygon(' + upper + '% 0, 100% 0, 100% 100%, ' + lower + '% 100%)'
        : 'polygon(0 0, ' + (100 - lower) + '% 0, ' + (100 - upper) + '% 100%, 0 100%)';
      paintScene(current, 1, smooth(progress, 0, .7));
      paintScene(next, range(progress, .15, 1) * .34);
      if (mask >= .64 && active !== next) setActive(next);
    } else {
      current = next;
      elapsed = timing.reveal * .34;
      show(current);
      paintScene(current, .34);
    }
    schedule();
  }

  function start(index = 0) {
    stopClock();
    timing = compact.matches ? mobile : desktop;
    started = true;
    current = index;
    elapsed = 0;
    automatic = motionAllowed();
    show(index);
    if (automatic) paintScene(index, 0);
    schedule();
  }

  function resize() {
    const { width, height } = stage.getBoundingClientRect();
    slant = Math.min(26, height / Math.max(width, 1) * 24);
    if (compact.matches && height) {
      for (const scene of scenes) {
        const gapCenter = (scene.chapter.querySelector('h3').getBoundingClientRect().bottom +
          scene.details.getBoundingClientRect().top) / 2;
        scene.highlightEnd = 100 * (gapCenter - scene.chapter.getBoundingClientRect().top) / height;
      }
    }
    if (ready && (!automatic || timer)) show(active);
  }

  buttons.forEach((button, index) => button.addEventListener('click', () => start(index)));

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= (visible ? .38 : .55);
    if (visible && ready && !started && motionAllowed()) start();
    if (visible) schedule();
    else stopClock();
  }, { threshold: [.38, .55] });

  function syncPreference() {
    if (!ready) return;
    if (document.hidden) stopClock();
    else if (!motionAllowed()) {
      automatic = false;
      stopClock();
      show(active);
    } else if (!started && visible) start();
    else if (started && !automatic) {
      current = active;
      elapsed = timing.reveal;
      automatic = true;
      schedule();
    } else schedule();
  }
  addEventListener('ambientpreferencechange', syncPreference);
  document.addEventListener('visibilitychange', syncPreference);
  reduced.addEventListener('change', syncPreference);

  education.setAttribute('data-cinematic', '');
  controls.hidden = false;
  show(0);
  resize();
  if (motionAllowed()) paintScene(0, 0);
  observer.observe(stage);
  const layoutObserver = new ResizeObserver(resize);
  layoutObserver.observe(stage);
  scenes.forEach(scene => layoutObserver.observe(scene.details));
  addEventListener('pagehide', stopClock);
  addEventListener('pageshow', syncPreference);
  Promise.allSettled(scenes.map(({ original }) => original.decode())).then(() => {
    ready = true;
    syncPreference();
  });
})();
