const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const pinned = matchMedia('(min-width: 900px) and (min-height: 660px) and (prefers-reduced-motion: no-preference)');
const work = document.querySelector('.work');
const track = document.querySelector('.works-track');
const stage = document.querySelector('.works-stage');
const meter = document.querySelector('.works-meter');
const countLabel = meter.querySelector('.works-count');
const nameLabel = meter.querySelector('.works-name');
const projectSelect = meter.querySelector('select');
const dossier = document.querySelector('.dossier');
const dossierBody = dossier.querySelector('.dossier-body');
const dossierImageButton = dossier.querySelector('.dossier-image-button');
const dossierImage = dossierImageButton.querySelector('img');
const dossierThumbs = dossier.querySelector('.dossier-thumbs');

const revealWindows = {
  '.scene-title': [.43, .54],
  '.scene-category': [.53, .59],
  '.scene-intro': [.57, .64],
  '.scene-role': [.61, .68],
  '.scene-highlight': [.66, .72],
  '.scene-tech': [.69, .745],
  '.scene-details': [.745, .75]
};

const projects = [...work.querySelectorAll('.work-scene')].map((scene) => {
  const source = scene.querySelector('.case-source');
  return {
    scene,
    source,
    title: scene.querySelector('h3').lastChild.textContent.trim(),
    category: scene.querySelector('.scene-category').textContent,
    details: scene.querySelector('.scene-details'),
    copy: source.querySelector('.case-copy'),
    gallery: [...source.querySelectorAll('[data-image]')],
    layers: Object.entries(revealWindows).map(([selector, range]) => [scene.querySelector(selector), range])
  };
});

const canOpenDossier = typeof dossier.showModal === 'function';
if (canOpenDossier) {
  root.classList.add('has-dossier');
  track.style.setProperty('--project-count', projects.length);
  meter.hidden = false;
}

const navLinks = [...document.querySelectorAll('.site-header nav a')];
const navSections = navLinks.map((link) => document.querySelector(link.hash));
const workLink = navLinks.find((link) => link.hash === '#projects');
const chapterLinks = [...document.querySelectorAll('.chapter-nav a')];
const chapters = chapterLinks.map((link) => document.querySelector(link.hash));
const timeline = [...document.querySelectorAll('.timeline li')];
const readingProgress = document.querySelector('.reading-progress');

let frame = 0;
let headerHeight = 0;
let trackStart = 0;
let step = 0;
let hold = 0;
const holdPhase = .85;
let visible = [];
let shownProject = -1;
let currentGallery = [];
let imageIndex = 0;
let opener;
let savedScroll = 0;
let locked = false;

function clamp(value) {
  return Math.max(0, Math.min(1, value));
}

function range(value, start, end) {
  return clamp((value - start) / (end - start));
}

function setLocation(links, sections, current) {
  links.forEach((link, i) => {
    if (sections[i] === current) {
      if (!link.hasAttribute('aria-current')) link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

function paint(project, phase, mix, incoming) {
  const { scene, layers, details } = project;
  const entry = range(phase, 0, .17);
  const exit = range(phase, .9, 1);
  const foreground = range(phase, .29, .49);
  scene.style.setProperty('--mix', mix);
  scene.style.setProperty('--background', range(phase, .13, .34));
  scene.style.setProperty('--cut', range(phase, .27, .49));
  scene.style.setProperty('--main-y', (24 * (1 - entry) - 12 * exit) + 'px');
  scene.style.setProperty('--main-scale', 1.06 - .06 * entry - .025 * exit);
  scene.style.setProperty('--foreground', foreground * (1 - exit));
  scene.style.setProperty('--foreground-y', (24 * (1 - foreground) - 16 * exit) + 'px');
  scene.style.setProperty('--main-opacity', 1 - range(phase, .91, .98));
  scene.style.setProperty('--text-exit', 1 - range(phase, .90, .96));
  for (const [layer, [start, end]] of layers) {
    layer?.style.setProperty('--reveal', range(phase, start, end));
  }
  const ready = !incoming && phase >= .75 && phase < .95;
  details.toggleAttribute('data-ready', ready);
  details.inert = !ready;
}

function showProject(index) {
  if (index === shownProject) return;
  shownProject = index;
  const project = projects[index];
  countLabel.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(projects.length).padStart(2, '0');
  nameLabel.textContent = project.title;
  projectSelect.value = project.scene.id;
}

function renderScroll() {
  frame = 0;
  if (locked) return;
  const y = scrollY;
  const pageTravel = root.scrollHeight - innerHeight;
  const progress = pageTravel > 0 ? clamp(y / pageTravel) : 0;
  const readingLine = headerHeight + 52;
  const atEnd = progress >= .999;
  const current = atEnd ? navSections.at(-1) : navSections.findLast((section) => section.getBoundingClientRect().top <= readingLine);
  const chapter = atEnd ? chapters.at(-1) : chapters.findLast((section) => section.getBoundingClientRect().top <= readingLine);
  const activeEntry = timeline.findLast((entry) => entry.getBoundingClientRect().top <= innerHeight * .62);

  if (canOpenDossier) {
    if (pinned.matches && step > 0) {
      const position = clamp((y - trackStart) / (step * projects.length)) * projects.length;
      const index = Math.min(projects.length - 1, Math.floor(position));
      const distance = (position - index) * step;
      const motionDistance = step - hold;
      const pauseDistance = Math.min(hold, Math.max(0, distance - motionDistance * holdPhase));
      const phase = clamp((distance - pauseDistance) / motionDistance);
      const incoming = projects[index + 1];
      const blend = incoming ? range(phase, .93, 1) : 0;
      const nextVisible = blend > 0 ? [projects[index], incoming] : [projects[index]];
      for (const project of visible) {
        if (nextVisible.includes(project)) continue;
        project.scene.removeAttribute('data-visible');
        project.scene.inert = true;
      }
      nextVisible.forEach((project, i) => {
        project.scene.dataset.visible = '';
        project.scene.toggleAttribute('data-incoming', i === 1);
        project.scene.inert = i === 1;
        paint(project, i === 1 ? 0 : phase, i === 1 ? blend : 1, i === 1);
      });
      visible = nextVisible;
      showProject(index);
      meter.style.setProperty('--works-progress', position / projects.length);
    } else {
      const index = projects.findLastIndex(({ scene }) => scene.getBoundingClientRect().top <= readingLine);
      showProject(Math.max(0, index));
      meter.style.setProperty('--works-progress', (shownProject + 1) / projects.length);
    }
  }

  readingProgress.style.transform = 'scaleX(' + progress + ')';
  root.toggleAttribute('data-in-works', chapter === work);
  if (chapter === work && document.activeElement.closest('.chapter-nav')) {
    workLink.focus({ preventScroll: true });
  }
  setLocation(navLinks, navSections, current);
  setLocation(chapterLinks, chapters, chapter);
  timeline.forEach((entry) => entry.toggleAttribute('data-active', entry === activeEntry));
}

function requestRender() {
  if (!frame) frame = requestAnimationFrame(renderScroll);
}

function measure() {
  headerHeight = document.querySelector('.site-header').offsetHeight;
  const trackTop = track.getBoundingClientRect().top;
  trackStart = scrollY + trackTop - headerHeight;
  step = (track.offsetHeight - stage.offsetHeight) / projects.length;
  hold = parseFloat(getComputedStyle(track).getPropertyValue('--chapter-hold')) || 0;
  requestRender();
}

function resetMode() {
  for (const { scene, details } of projects) {
    scene.inert = canOpenDossier && pinned.matches;
    details.inert = false;
    scene.removeAttribute('data-visible');
    scene.removeAttribute('data-incoming');
    scene.style.removeProperty('--mix');
  }
  visible = [];
  measure();
}

function goToProject(project) {
  measure();
  if (canOpenDossier && pinned.matches && step > 0) {
    const holdMidpoint = (step - hold) * holdPhase + hold / 2;
    scrollTo(0, trackStart + step * projects.indexOf(project) + holdMidpoint);
  } else {
    project.scene.scrollIntoView();
  }
  requestRender();
}

addEventListener('scroll', requestRender, { passive: true });
addEventListener('resize', measure, { passive: true });
pinned.addEventListener('change', resetMode);
resetMode();

function syncProjectHash() {
  const id = location.hash.slice(1);
  const project = projects.find(({ scene, source }) => id === scene.id || id === source.id);
  if (project && canOpenDossier) goToProject(project);
}

if (canOpenDossier) {
  projectSelect.addEventListener('change', () => {
    const project = projects.find(({ scene }) => scene.id === projectSelect.value);
    goToProject(project);
  });
  addEventListener('hashchange', syncProjectHash);
  requestAnimationFrame(syncProjectHash);
}

function showImage(index) {
  imageIndex = (index + currentGallery.length) % currentGallery.length;
  const link = currentGallery[imageIndex];
  const name = link.querySelector('img').alt;
  dossierImage.src = link.href;
  dossierImage.alt = name;
  dossier.querySelector('.dossier-caption').textContent = (imageIndex + 1) + ' / ' + currentGallery.length + ': ' + name;
  [...dossierThumbs.children].forEach((thumb, i) => thumb.setAttribute('aria-pressed', String(i === imageIndex)));
  setImageExpanded(false);
}

function setImageExpanded(expanded) {
  dossierImageButton.setAttribute('aria-pressed', String(expanded));
  dossierImageButton.setAttribute('aria-label', expanded ? 'Reduce screenshot' : 'Enlarge screenshot');
  dossierImageButton.scrollTop = 0;
  dossierImageButton.scrollLeft = 0;
}

function openDossier(project, trigger) {
  opener = trigger;
  savedScroll = scrollY;
  currentGallery = project.gallery;
  dossier.querySelector('h2').textContent = project.title;
  dossier.querySelector('.dossier-category').textContent = project.category;
  dossier.querySelector('.dossier-copy').replaceChildren(...[...project.copy.children].map((child) => child.cloneNode(true)));
  dossierThumbs.replaceChildren(...currentGallery.map((link, i) => {
    const button = document.createElement('button');
    const image = link.querySelector('img').cloneNode();
    button.type = 'button';
    button.dataset.imageIndex = i;
    button.setAttribute('aria-label', 'Show ' + image.alt);
    image.alt = '';
    button.append(image);
    return button;
  }));
  showImage(0);
  locked = true;
  root.classList.add('dossier-open');
  dossier.showModal();
  dossierBody.scrollTop = 0;
}

if (canOpenDossier) {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const id = link.hash.slice(1);
    const project = projects.find(({ scene, details }) => scene.id === id || details === link);
    if (!project) return;
    event.preventDefault();
    if (link === project.details) {
      openDossier(project, link);
    } else {
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      goToProject(project);
    }
  });

  dossier.addEventListener('close', () => {
    root.classList.remove('dossier-open');
    scrollTo(0, savedScroll);
    opener?.focus({ preventScroll: true });
    locked = false;
    measure();
  });
  dossier.addEventListener('click', (event) => {
    const control = event.target.closest('[data-step], [data-image-index]');
    if (control?.hasAttribute('data-step')) showImage(imageIndex + Number(control.dataset.step));
    if (control?.hasAttribute('data-image-index')) showImage(Number(control.dataset.imageIndex));
  });
  dossierImageButton.addEventListener('click', () => {
    setImageExpanded(dossierImageButton.getAttribute('aria-pressed') !== 'true');
  });
  dossier.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (dossierImageButton.getAttribute('aria-pressed') === 'true') return;
    event.preventDefault();
    showImage(imageIndex + (event.key === 'ArrowLeft' ? -1 : 1));
  });
}

const copyButton = document.querySelector('.copy-email');
const copyStatus = document.querySelector('.copy-status');
if (navigator.clipboard?.writeText) {
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(document.querySelector('.email').textContent);
      copyStatus.textContent = 'Email address copied.';
    } catch {
      copyStatus.textContent = 'Select the email address to copy it.';
    }
  });
}

function initializeChapterMotion() {
  const control = document.querySelector('.motion-toggle');
  if (typeof IntersectionObserver !== 'function') return;
  let paused = false;

  function syncMotionPreference() {
    root.toggleAttribute('data-ambient-paused', paused || reduced.matches || document.hidden);
    control.hidden = reduced.matches;
    control.querySelector('.motion-toggle-label').textContent = paused ? 'Resume motion' : 'Pause motion';
    const action = paused ? 'Resume ambient motion' : 'Pause ambient motion';
    control.setAttribute('aria-label', action);
    control.title = action;
    control.toggleAttribute('data-paused', paused);
    dispatchEvent(new Event('ambientpreferencechange'));
    measure();
  }

  control.addEventListener('click', () => {
    paused = !paused;
    syncMotionPreference();
  });
  document.addEventListener('visibilitychange', syncMotionPreference);
  reduced.addEventListener('change', syncMotionPreference);
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      target.toggleAttribute('data-motion-visible', isIntersecting);
      if (isIntersecting && !reduced.matches && !target.matches('.work-scene')) {
        target.setAttribute('data-motion-seen', '');
      }
    }
  }, { rootMargin: '-55px 0px -10% 0px' });
  chapters.forEach((section) => observer.observe(section));
  projects.forEach(({ scene }) => observer.observe(scene));
  root.classList.add('has-chapter-motion');
  syncMotionPreference();
}

function initializeLeadershipFilm() {
  const section = document.getElementById('leadership');
  const tracks = [...section.querySelectorAll('.leadership-film-track')];
  if (typeof tracks[0]?.animate !== 'function' || typeof IntersectionObserver !== 'function') return;

  const mobile = matchMedia('(max-width: 700px)');
  const ambientSpeeds = [27, 21, 33];
  const peakSpeeds = [340, 295, 370];
  const acceleration = 500;
  const deceleration = 2450;
  const rampEnd = acceleration + deceleration;
  let visible = false;
  let running = false;
  let elapsed = 0;
  let previousTime = null;
  let rampFrame = 0;

  const rows = tracks.map((track, index) => {
    const sequence = track.firstElementChild;
    const duplicate = sequence.cloneNode(true);
    const frames = [{ transform: 'translate3d(0, 0, 0)' }, { transform: 'translate3d(-50%, 0, 0)' }];
    track.append(duplicate);
    const animation = track.animate(index === 1 ? frames.reverse() : frames, {
      duration: 1000,
      iterations: Infinity,
      easing: 'linear'
    });
    animation.pause();
    animation.currentTime = [80, 720, 230][index];
    return { sequence, animation, ambient: ambientSpeeds[index], peak: peakSpeeds[index], duration: 1000 };
  });

  function smooth(progress) {
    return progress * progress * (3 - 2 * progress);
  }

  function setRates() {
    const rise = smooth(clamp(elapsed / acceleration));
    const fall = smooth(clamp((elapsed - acceleration) / deceleration));
    for (const { animation, ambient, peak, shown } of rows) {
      if (!shown) continue;
      const peakRate = (mobile.matches ? peak * .54 : peak) / ambient;
      animation.updatePlaybackRate(1 + (peakRate - 1) * rise * (1 - fall));
    }
  }

  function continueRamp(time) {
    if (previousTime !== null) elapsed = Math.min(rampEnd, elapsed + time - previousTime);
    previousTime = time;
    setRates();
    rampFrame = elapsed < rampEnd ? requestAnimationFrame(continueRamp) : 0;
  }

  function measureRows() {
    for (const row of rows) {
      const distance = row.sequence.offsetWidth;
      if (!distance) {
        if (row.shown) row.animation.pause();
        row.shown = false;
        continue;
      }
      if (!row.shown && running) row.animation.play();
      row.shown = true;
      const duration = distance / (row.ambient * (mobile.matches ? .65 : 1)) * 1000;
      if (duration === row.duration) continue;
      const progress = ((row.animation.currentTime ?? 0) % row.duration) / row.duration;
      row.animation.effect.updateTiming({ duration });
      row.animation.currentTime = progress * duration;
      row.duration = duration;
    }
    if (running) setRates();
  }

  function syncFilm() {
    const globallyPaused = root.hasAttribute('data-ambient-paused');
    const shouldRun = visible && !document.hidden && !globallyPaused && !reduced.matches;
    if (shouldRun === running) return;
    running = shouldRun;
    if (running) {
      section.setAttribute('data-film-entered', '');
      setRates();
      rows.filter(({ shown }) => shown).forEach(({ animation }) => animation.play());
      if (elapsed < rampEnd) rampFrame = requestAnimationFrame(continueRamp);
    } else {
      cancelAnimationFrame(rampFrame);
      previousTime = null;
      rows.forEach(({ animation }) => animation.pause());
    }
  }

  document.addEventListener('visibilitychange', syncFilm);
  addEventListener('ambientpreferencechange', syncFilm);
  reduced.addEventListener('change', syncFilm);
  const viewportObserver = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio >= .16) visible = true;
    else if (!entry.isIntersecting) visible = false;
    syncFilm();
  }, { threshold: [0, .16] });
  viewportObserver.observe(section);
  if (typeof ResizeObserver === 'function') {
    const resizeObserver = new ResizeObserver(measureRows);
    rows.forEach(({ sequence }) => resizeObserver.observe(sequence));
  }
  mobile.addEventListener('change', measureRows);
  measureRows();
  syncFilm();
}

initializeChapterMotion();
initializeLeadershipFilm();
