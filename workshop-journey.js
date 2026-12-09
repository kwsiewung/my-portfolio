(() => {
  const bridge = document.querySelector('.workshop-journey');
  const viewport = bridge.querySelector('.journey-stage');
  const work = document.querySelector('#projects');
  const lab = document.querySelector('#skills');
  const header = document.querySelector('.site-header');
  const motion = document.querySelector('.motion-toggle');
  const dialog = document.querySelector('.dossier');
  const finalProject = work.querySelector('.scene-portfolio');
  const sourceImage = finalProject.querySelector('.scene-main');
  const finalStage = work.querySelector('.works-stage');
  const track = finalStage.parentElement;
  const rabbit = bridge.querySelector('.journey-rabbit');
  const rabbitWindow = bridge.querySelector('.journey-rabbit-window');
  const bird = bridge.querySelector('.journey-bird');
  const residentRabbit = lab.querySelector('.lab-rabbit');
  const residentBird = lab.querySelector('.lab-bird');
  const labHeading = lab.querySelector('.lab-heading');
  const forest = bridge.querySelector('.journey-forest');
  const growth = bridge.querySelector('.journey-growth');
  const sun = bridge.querySelector('.journey-sun');
  const wipe = bridge.querySelector('.journey-wipe');
  const foliage = bridge.querySelector('.journey-foliage');
  const landscape = bridge.querySelector('.journey-landscape');
  const trees = bridge.querySelector('.journey-trees');
  const ground = bridge.querySelector('.journey-ground');
  const code = bridge.querySelector('.journey-code');
  const buildTitle = code.querySelector('.journey-build-title');
  const buildCaption = code.querySelector('.journey-build-caption');
  const commandBlock = code.querySelector('.journey-commands');
  const shade = bridge.querySelector('.journey-shade');
  const petals = bridge.querySelector('.journey-petals');
  const benchTrace = bridge.querySelector('.journey-bench-trace');
  const commands = [...bridge.querySelectorAll('.journey-commands code')].map((element) => ({ element, text: element.textContent }));
  const stations = [...lab.querySelectorAll('.lab-station')].map((element) => ({
    element,
    apparatus: element.querySelector('.lab-apparatus'),
    info: element.querySelector('.lab-station-info')
  }));
  const terrain = lab.querySelector('.lab-game-ground');
  const gardenTree = lab.querySelector('.lab-game-tree');
  const mediaReduced = matchMedia('(prefers-reduced-motion: reduce)');

  const JOURNEY = {
    scrollVh: { desktop: 270, tablet: 172, mobile: 112 },
    rabbitWidth: 76,
    birdWidth: 57,
    foregroundScale: { rabbit: { wide: 4.75, compact: 2.65 }, bird: { wide: 4.05, compact: 2.52 } },
    camera: { forestZoom: .12 },
    parallax: { distant: 54, trees: 138, foreground: 235 },
    escape: { jump: .21, land: .35 },
    wipe: { start: .35, end: .50 },
    journey: { end: .72 },
    type: [[.733, .767], [.774, .807], [.815, .851], [.852, .889]],
    birdOrbit: { wide: { x: .079, y: .078 }, compact: { x: .061, y: .061 }, descend: .921 },
    construct: [[.798, .844], [.842, .885], [.891, .935]],
    arrive: { start: .92, end: .989 }
  };
  const renderRabbit = createAnimalSprite(rabbit, 'rabbit', JOURNEY.rabbitWidth);
  const renderBird = createAnimalSprite(bird, 'bird', JOURNEY.birdWidth);

  let frame = 0;
  let needsMeasure = true;
  let watching = false;
  let playing = false;
  let yieldedArrival = false;
  let arrivalFacing = 1;
  let lastTime = 0;
  let lastProgress = -1;
  let lastMovement = 0;
  let bounds;
  let actors;

  function fraction(value, start, end) {
    return Math.max(0, Math.min(1, (value - start) / (end - start)));
  }

  function ease(value, start, end) {
    const t = fraction(value, start, end);
    return t * t * (3 - 2 * t);
  }

  const mix = (from, to, amount) => from + (to - from) * amount;
  const translate = (x, y) => 'translate3d(' + x + 'px,' + y + 'px,0)';
  const setOpacity = (element, opacity) => { element.style.opacity = opacity.toFixed(3); };

  function liveTargets() {
    const project = bounds.projectNode.getBoundingClientRect();
    const position = sourceImage.getBoundingClientRect();
    const { projectTop } = bounds;
    const ratio = sourceImage.naturalWidth / sourceImage.naturalHeight || 1.78;
    const w = Math.min(position.width, position.height * ratio);
    const h = w / ratio;
    const art = {
      x: position.left + (position.width - w) / 2,
      y: position.top - project.top + (position.height - h) / 2 + projectTop,
      w, h
    };

    const labTop = lab.getBoundingClientRect().top;
    function landingPoint(element) {
      const host = element.getBoundingClientRect();
      return { x: host.left, y: host.top - labTop };
    }

    actors = { art, rabbit: landingPoint(residentRabbit), bird: landingPoint(residentBird) };
  }

  function measure() {
    needsMeasure = false;
    const mobile = innerWidth <= 720;
    const length = mobile ? JOURNEY.scrollVh.mobile : innerWidth <= 1120 ? JOURNEY.scrollVh.tablet : JOURNEY.scrollVh.desktop;
    bridge.style.setProperty('--journey-travel', length + 'svh');
    const sticky = matchMedia('(min-width: 900px) and (min-height: 660px)').matches;
    bridge.style.setProperty('--journey-overlap', sticky ? 'var(--journey-viewport)' :
      Math.min(viewport.offsetHeight, finalProject.offsetHeight) + 'px');
    const stage = viewport.getBoundingClientRect();
    const top = header.offsetHeight;
    const anchorPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || top;
    // Complete before the native #skills anchor stops below the sticky header.
    const travel = Math.max(1, bridge.offsetHeight - viewport.offsetHeight - Math.max(0, anchorPadding - top) - 2);
    const overlap = sticky ? stage.height : Math.min(stage.height, finalProject.offsetHeight);
    const projectNode = sticky ? finalStage : finalProject;
    const projectPin = Math.ceil(travel * JOURNEY.wipe.end);
    const labPin = Math.round(travel * .145);
    track.style.setProperty('--journey-project-pin', projectPin + 'px');
    track.style.setProperty('--journey-project-top', (top + overlap - projectNode.offsetHeight) + 'px');
    bridge.style.setProperty('--journey-project-pin', projectPin + 'px');
    bridge.style.setProperty('--journey-lab-pin', labPin + 'px');
    lab.parentElement.style.setProperty('--journey-lab-pin', labPin + 'px');
    const start = scrollY + bridge.getBoundingClientRect().top - top;
    bounds = { start, end: start + travel, travel, width: stage.width, height: stage.height, mobile,
      projectNode, projectTop: overlap - projectNode.offsetHeight, projectDepth: overlap,
      labEntry: travel + Math.max(0, anchorPadding - top) + 2 - labPin };
    liveTargets();
    lastProgress = -1;
  }

  function setArrival(active, arrived = false) {
    if (playing === active) return;
    playing = active;
    yieldedArrival = false;
    rabbit.style.removeProperty('visibility');
    bird.style.removeProperty('visibility');
    bridge.toggleAttribute('data-playing', active);
    lab.toggleAttribute('data-lab-arriving', active);
    lab.dispatchEvent(new CustomEvent('workshophandoff', { detail: { active, arrived, facing: arrivalFacing } }));
    if (active) liveTargets();
    else {
      clearConstruction();
      viewport.style.removeProperty('--journey-project-depth');
    }
  }

  function clearConstruction() {
    labHeading.style.removeProperty('opacity');
    terrain.style.removeProperty('transform');
    gardenTree.style.removeProperty('transform');
    for (const { element, apparatus, info } of stations) {
      apparatus.style.removeProperty('opacity');
      info.style.removeProperty('opacity');
      element.style.removeProperty('--construction-trace');
    }
  }

  function paintConstruction(progress) {
    setOpacity(labHeading, yieldedArrival ? 1 : ease(progress, .887, .973));
    for (const [i, { element, apparatus, info }] of stations.entries()) {
      const [start, end] = JOURNEY.construct[i];
      const stage = yieldedArrival ? 1 : ease(progress, start, end);
      setOpacity(apparatus, stage);
      setOpacity(info, yieldedArrival ? 1 : ease(progress, start + .023, end + .041));
      element.style.setProperty('--construction-trace', (Math.sin(stage * Math.PI) * .8).toFixed(3));
    }
    const grow = ease(progress, .844, .904);
    terrain.style.transform = 'scaleY(' + mix(.77, 1, grow) + ')';
    gardenTree.style.transform = 'scale(' + mix(.87, 1, grow) + ')';
  }

  function paintCommands(progress) {
    const inView = ease(progress, .712, .745) * (1 - ease(progress, .902, .928));
    setOpacity(code, inView);
    setOpacity(shade, ease(progress, .70, .745) * (1 - ease(progress, .866, .928)));
    const lift = ease(progress, .816, .902) * (bounds.mobile ? 112 : 161);
    const titleOut = ease(progress, .791, .856);
    setOpacity(buildTitle, 1 - titleOut);
    setOpacity(buildCaption, 1 - titleOut);
    code.style.transform = translate(0, mix(20, -26, ease(progress, .712, .941)));
    commandBlock.style.transform = translate(0, -lift);
    for (const [i, { element, text }] of commands.entries()) {
      const [start, end] = JOURNEY.type[i];
      const length = Math.floor(text.length * fraction(progress, start, end));
      const typed = text.slice(0, length);
      if (element.textContent !== typed) element.textContent = typed;
      element.toggleAttribute('data-typing', progress >= start && progress < end);
      element.toggleAttribute('data-built', i > 0 && progress >= JOURNEY.construct[i - 1][0]);
    }
    setOpacity(benchTrace, .76 * ease(progress, .791, .819) * (1 - ease(progress, .9, .951)));
    benchTrace.style.transform = 'scaleX(' + ease(progress, .791, .9) + ')';
  }

  function paintRabbit(progress, sourceX, edge) {
    const { width, height, mobile } = bounds;
    const { jump, land } = JOURNEY.escape;
    const max = JOURNEY.foregroundScale.rabbit[mobile ? 'compact' : 'wide'];
    const nearX = width * (mobile ? .52 : .55);
    const nearY = height * .88;
    const farX = width * (mobile ? .79 : .83);
    const stacked = innerWidth <= 1120;
    const farY = height * (mobile ? .81 : .78);
    const targetY = actors.rabbit.y + Math.max(0, bounds.labEntry - bounds.travel * progress);
    const approachY = stacked ? farY : mix(farY, targetY + 12, ease(progress, .863, .92));
    let x, y, scale, action, direction;

    rabbitWindow.style.overflow = progress < jump ? 'clip' : 'visible';
    rabbitWindow.style.height = Math.max(0, edge + 2) + 'px';
    if (progress < jump) {
      const peek = ease(progress, .18, jump);
      x = sourceX;
      y = edge + mix(38, 0, peek) + 6 * Math.sin(peek * Math.PI * 2);
      scale = mix(.74, 1, peek);
      action = 'idle';
      direction = sourceX > nearX ? -1 : 1;
    } else if (progress < land) {
      const t = ease(progress, jump, land);
      x = mix(sourceX, nearX, Math.pow(t, 1.32));
      y = mix(edge, nearY, t) - Math.sin(t * Math.PI) * height * (mobile ? .043 : .082);
      scale = mix(mix(1, 2.45, t), max, Math.sin(Math.PI * t));
      action = 'jump';
      direction = sourceX > nearX ? -1 : 1;
    } else if (progress < JOURNEY.arrive.start) {
      const t = ease(progress, .44, JOURNEY.journey.end);
      x = mix(nearX, farX, t);
      y = mix(nearY, approachY, t) - Math.abs(Math.sin(t * Math.PI * 5)) * mix(16, 6, t);
      scale = mix(2.45, 1.17, t);
      direction = 1;
      action = progress < .44 || t === 1 ? 'idle' : 'hop';
    } else {
      const t = ease(progress, JOURNEY.arrive.start, JOURNEY.arrive.end);
      const offscreen = stacked && actors.rabbit.y > height - 12;
      const targetX = offscreen ? width * .81 : actors.rabbit.x;
      const landingY = offscreen ? height + JOURNEY.rabbitWidth : targetY;
      const stride = 1 - Math.pow(1 - t, 1.36);
      x = mix(farX, targetX, stride);
      // Lead with the horizontal movement. The descent follows the garden's ground anchor.
      y = mix(approachY, landingY, Math.pow(t, 1.18));
      scale = mix(1.17, 1, t);
      direction = arrivalFacing = targetX < farX ? -1 : 1;
      action = t >= .98 ? 'idle' : offscreen ? 'jump' : 'hop';
    }
    rabbit.style.transform = translate(x, y) + ' scale(' + scale + ')';
    setOpacity(rabbit, ease(progress, .18, .206));

    const scatter = fraction(progress, land, .408);
    petals.style.transform = translate(nearX, nearY - 7);
    petals.style.setProperty('--petal-travel', ease(progress, land, .408));
    setOpacity(petals, Math.sin(scatter * Math.PI) * .78);
    return { action, direction };
  }

  function paintBird(progress) {
    const { width, height, mobile } = bounds;
    const near = ease(progress, .236, .325);
    const retreat = ease(progress, .35, .72);
    const approach = ease(progress, JOURNEY.birdOrbit.descend, .987);
    const size = JOURNEY.foregroundScale.bird[mobile ? 'compact' : 'wide'];
    const orbitStart = JOURNEY.type[0][0];
    const orbitEnd = JOURNEY.type.at(-1)[1];
    const circling = progress >= orbitStart && progress < orbitEnd;
    const angle = 2 * Math.PI * ease(progress, orbitStart, orbitEnd);
    const radius = JOURNEY.birdOrbit[mobile ? 'compact' : 'wide'];
    const { art } = actors;
    const sourceX = Math.min(width * .9, art.x + art.w * .94);
    const originY = Math.max(height * .09, Math.min(height * .31, art.y - height * .035));
    const flightX = width * (mix(mix(sourceX / width, mobile ? .83 : .67, near), mobile ? .87 : .82, retreat) - radius.x * (1 - Math.cos(angle)));
    const flightY = height * (mix(mix(originY / height, mobile ? .20 : .38, near), mobile ? .24 : .29, retreat) - radius.y * Math.sin(angle)) -
      Math.sin(near * Math.PI) * height * .09;
    const targetY = actors.bird.y + Math.max(0, bounds.labEntry - bounds.travel * progress);
    const x = mix(flightX, actors.bird.x, approach);
    const y = mix(flightY, targetY, approach);
    const scale = mix(mix(mix(.78, size, near), 1.10, retreat), 1, approach);
    bird.style.transform = translate(x, y) + ' scale(' + scale + ')';
    setOpacity(bird, ease(progress, .23, .252));
    return {
      birdAction: progress < .255 ? 'take-off' : approach > .98 ? 'idle' : approach > .84 ? 'land' : circling || approach > 0 || retreat <= .83 ? 'fly' : 'glide',
      birdFacing: circling ? (Math.sin(angle) <= 0 ? 1 : -1) : approach >= .98 || (near >= 1 && retreat < 1) ? 1 : -1
    };
  }

  function paint(progress) {
    const { width, height, mobile } = bounds;
    const { art } = actors;
    const { start, end } = JOURNEY.wipe;
    const growthProgress = ease(progress, 0, .27);
    const reveal = ease(progress, start, end);
    const depth = ease(progress, .37, .72) * (mobile ? .48 : 1);
    const ridge = mix(113, -19, reveal);

    viewport.style.setProperty('--journey-project-depth', (progress < end ? bounds.projectDepth : height) + 'px');
    setOpacity(sun, growthProgress * (1 - reveal));
    setOpacity(forest, 1 - ease(progress, .845, .928));
    forest.style.clipPath = reveal === 1 ? 'none' : reveal === 0 ? 'inset(100%)' :
      'polygon(0 ' + (ridge - 6) + '%, 12% ' + (ridge - 11) + '%, 29% ' + (ridge - 8) +
      '%, 51% ' + (ridge - 1) + '%, 73% ' + (ridge + 4) + '%, 89% ' + (ridge + 3) +
      '%, 100% ' + ridge + '%, 100% 100%, 0 100%)';
    growth.style.transform = translate(0, mix(height * .28, 0, growthProgress) - reveal * height * .4);
    setOpacity(growth, growthProgress * (1 - reveal));
    wipe.style.transform = translate(0, ridge * height / 100);
    setOpacity(wipe, ease(progress, start, start + .015) * (1 - ease(progress, end - .018, end)));
    setOpacity(foliage, ease(progress, .045, .24) * (1 - ease(progress, .855, .964)));
    landscape.style.transform = translate(-JOURNEY.parallax.distant * depth, 18 * depth) +
      ' scale(' + (1 + JOURNEY.camera.forestZoom * depth) + ')';
    trees.style.transform = translate(-JOURNEY.parallax.trees * depth, 30 * depth);
    foliage.style.transform = translate(-JOURNEY.parallax.foreground * depth, 43 * depth);
    ground.style.transform = translate(-JOURNEY.parallax.trees * .6 * depth, 14 * depth);

    paintCommands(progress);
    paintConstruction(progress);
    const edge = Math.max(height * (mobile ? .48 : .38), Math.min(height * .8, art.y + art.h));
    const sourceX = Math.max(width * .56, Math.min(width * .87, art.x + art.w * .85));
    return { ...paintRabbit(progress, sourceX, edge), ...paintBird(progress) };
  }

  function draw(now) {
    frame = 0;
    if (!bridge.hasAttribute('data-enabled') || document.hidden || dialog.open) {
      lastTime = 0;
      return;
    }
    if (needsMeasure) measure();
    const progress = fraction(scrollY, bounds.start, bounds.end);
    if (progress === 0 || progress === 1) {
      setArrival(false, progress === 1);
      lastTime = 0;
      lastProgress = progress;
      return;
    }
    setArrival(true);
    const dt = lastTime ? Math.min(.05, (now - lastTime) / 1000) : 0;
    lastTime = now;
    if (progress !== lastProgress) {
      lastMovement = now;
      lastProgress = progress;
      actors.pose = paint(progress);
    }
    if (actors.pose) {
      const { action, direction, birdAction, birdFacing } = actors.pose;
      renderRabbit(now - lastMovement > 120 && action === 'hop' ? 'idle' : action, dt, direction);
      renderBird(birdAction, dt, birdFacing);
    }
    if (watching) requestFrame();
  }

  function requestFrame() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function invalidate() {
    needsMeasure = true;
    requestFrame();
  }

  function syncPreference() {
    const enabled = !mediaReduced.matches && !motion.hasAttribute('data-paused');
    bridge.toggleAttribute('data-enabled', enabled);
    if (!enabled) {
      setArrival(false);
      track.style.removeProperty('--journey-project-pin');
    }
    invalidate();
  }

  function yieldToWorkshop(event) {
    if (!playing || yieldedArrival || !event.target.closest('.lab-apparatus, .lab-station-info')) return;
    yieldedArrival = true;
    rabbit.style.visibility = 'hidden';
    bird.style.visibility = 'hidden';
    lab.removeAttribute('data-lab-arriving');
    lab.dispatchEvent(new CustomEvent('workshophandoff', { detail: { active: false, arrived: true, facing: arrivalFacing } }));
    paintConstruction(lastProgress);
  }

  const observer = new IntersectionObserver(([entry]) => {
    watching = entry.isIntersecting;
    requestFrame();
  });
  observer.observe(bridge);
  new ResizeObserver(invalidate).observe(bridge.parentElement);
  sourceImage.addEventListener('load', invalidate);
  addEventListener('scroll', requestFrame, { passive: true });
  addEventListener('resize', invalidate, { passive: true });
  lab.addEventListener('focusin', yieldToWorkshop);
  lab.addEventListener('pointerdown', yieldToWorkshop, { capture: true, passive: true });
  addEventListener('ambientpreferencechange', syncPreference);
  document.addEventListener('visibilitychange', requestFrame);
  new MutationObserver(requestFrame).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  syncPreference();
})();
