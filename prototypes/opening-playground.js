(() => {
  const stage = document.getElementById('stage');
  const picker = document.querySelector('.proto-picker');
  const highlight = picker.querySelector('.proto-picker-highlight');
  const buttons = [...picker.querySelectorAll('.proto-picker-item:not(.proto-picker-replay)')];
  const viewport = document.getElementById('viewport');
  const motion = document.getElementById('motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const roles = ['Frontend Developer', 'UI/UX Designer', 'Software Developer', 'Game Developer', 'Multimedia Computing Student'];
  const images = [
    { name: 'Paw Heroes', category: 'Game development', file: 'unity1.jpg', anchor: 'paw-heroes' },
    { name: 'Sarawak Crafts', category: 'Web development', file: 'sarawakcrafts1.png', anchor: 'sarawak-crafts' },
    { name: 'Deep Sea Cleaner', category: 'Game development', file: 'deepseacleaner2.jpg', anchor: 'deep-sea-cleaner' }
  ];
  const concepts = [
    { id: 'cover', name: 'Editorial Cover', image: 0, exit: [0, -52, .05],
      summary: 'A single-line name above a wide project image, like the cover of a design annual.',
      mobile: 'Keeps the full name on one line and gives the project image a taller crop.',
      entry: 'The name wipes on from the left, then the role and work link follow.',
      idle: 'A quiet image drift and the gold typing loop hold the cover composition.',
      leave: 'The title lifts while the project strip expands slightly.',
      review: 'High visual impact and clear personal attribution. The closest fit to the portfolio’s editorial tone. The panoramic crop shows a detail of the project rather than the full board.' },
    { id: 'split', name: 'Studio Split', image: 0, exit: [-51, 0, .07],
      summary: 'A quiet typography field meets a full-height project image.',
      mobile: 'The surname and given name stack above a full-width project panel.',
      entry: 'The name moves in horizontally while the image reveals in place.',
      idle: 'The project panel drifts independently of the stable name.',
      leave: 'The text slides left and the image advances gently.',
      review: 'The strongest balance of name recognition, project evidence and accessible contrast. The two fields adapt cleanly to a phone, with little extra rendering work.' },
    { id: 'cinema', name: 'Cinema Title', image: 2, exit: [0, -34, .09],
      summary: 'A centred title over an edge-to-edge world, with the full name grouped as Kiew / Sie Wung.',
      mobile: 'Keeps the centred two-line title and changes the crop to preserve the image subject.',
      entry: 'The title settles from a slight enlargement over a dimmed image.',
      idle: 'A slow image drift behind the typing line provides depth.',
      leave: 'The title lifts and softens as the world continues to move.',
      review: 'Strong motion potential and the best match for game and multimedia storytelling. The image contrast needs attention when adding future slides.' },
    { id: 'index', name: 'Swiss Index', image: 1, exit: [-24, -22, .02],
      summary: 'A weight-led sans-serif name, structural rules and a right-aligned evidence column.',
      mobile: 'The identity sits on a left rule and the project image aligns to the right below it.',
      entry: 'Surname and given name arrive 110 ms apart.',
      idle: 'The type grid stays still while the project image breathes and the role types.',
      leave: 'The identity block slides diagonally; the image moves very little.',
      review: 'Precise and highly readable for frontend interviews. Its structured image rail lends itself to other sections, although the look is calmer than the four-season portal.' },
    { id: 'signature', name: 'Personal Signature', image: 0, exit: [19, -32, .018],
      summary: 'An italic, name-led composition on the portfolio’s warm linen palette.',
      mobile: 'Offsets the intact given name and attaches a smaller plate below it.',
      entry: 'A horizontal mask uncovers the signature, followed by the project plate.',
      idle: 'Movement is confined to the project plate, caret and gold role.',
      leave: 'The signature rises into the matching linen Identity background.',
      review: 'Distinctive and personal, with inexpensive motion and strong text contrast. Its visual emphasis is on the maker, so there is less room for project evidence.' },
    { id: 'imprint', name: 'Image Imprint', image: 0, exit: [0, -30, .035],
      summary: 'The project artwork fills the lettering as a fixed print, above a separate moving project strip.',
      mobile: 'Uses a two-line name and gives the strip the full usable width.',
      entry: 'The printed name settles as one block.',
      idle: 'The mask stays stable while the independent project strip cycles.',
      leave: 'The print rises and the moving strip nudges forward.',
      review: 'An original link to the WORK letter treatment. Strong visual impact, with a larger contrast risk than solid type. A solid-colour fallback is built in.' },
    { id: 'kinetic', name: 'Kinetic Outline', image: 2, exit: [36, -26, .06],
      summary: 'A large outlined surname becomes a graphic layer above a solid, accessible title.',
      mobile: 'Moves the outline into its own strip above the name.',
      entry: 'Outline and solid title move in on a diagonal.',
      idle: 'The outline stays still after assembly, with the project and role providing motion.',
      leave: 'The title exits diagonally toward the next chapter.',
      review: 'Memorable developer branding with strong animation potential. Repeating the surname adds energy and demands more space on smaller screens.' },
    { id: 'diptych', name: 'Project Diptych', image: 1, exit: [32, -20, .05],
      summary: 'Project evidence goes first, with a compact name and identity column alongside it.',
      mobile: 'Reads image first, then a ruled name and work link.',
      entry: 'The project appears in place and the name enters on a diagonal.',
      idle: 'The project remains the largest moving surface, with a steady text rail.',
      leave: 'The right-hand type moves away as the project image advances.',
      review: 'The clearest proof-of-work direction. It balances software and visual design well, with a little less name prominence than the cover.' }
  ];

  let current = 0;
  let paused = false;
  let cleanup = () => {};
  let pendingMount = 0;

  function moveHighlight() {
    const button = buttons[current];
    highlight.style.width = button.offsetWidth + 'px';
    highlight.style.transform = 'translateX(' + button.offsetLeft + 'px)';
  }

  function markup(concept) {
    return '<div class="preview ' + concept.id + '">' +
      '<header class="preview-nav"><strong>Kiew Sie Wung</strong><nav aria-label="Portfolio preview">' +
      '<a href="../index.html#about">About</a><a href="../index.html#experience">Experience</a>' +
      '<a href="../index.html#projects">Work</a><a href="../index.html#contact">Contact</a></nav></header>' +
      '<section class="hero" aria-label="Opening preview">' +
      '<span class="echo" aria-hidden="true"' + (concept.id === 'kinetic' ? '' : ' hidden') + '>Kiew</span>' +
      '<div class="hero-copy"><h2 class="name"><span>Kiew</span> <span>Sie Wung</span></h2>' +
      '<div class="hero-support"><p class="role"><span class="screen-reader">' + roles.join(', ') + '</span>' +
      '<span class="role-measure" aria-hidden="true">Multimedia Computing Student</span>' +
      '<span class="role-text" aria-hidden="true">' + roles[0] + '</span></p>' +
      '<a class="hero-link" href="../index.html#projects">Explore my work <span aria-hidden="true">↗</span></a></div></div>' +
      '<figure class="media"><div class="shot" aria-hidden="true"><img alt=""><img alt=""></div>' +
      '<figcaption><a class="project-link"></a><span class="project-category"></span></figcaption></figure>' +
      '<a class="hero-next" href="#identity-preview">Next chapter <span aria-hidden="true">↓</span></a></section>' +
      '<section id="identity-preview" class="handoff" tabindex="-1"><p>Identity</p>' +
      '<h2>From business interfaces to playable worlds.</h2><a href="../index.html#about">View the Identity chapter ↗</a></section></div>';
  }

  function startPreview(concept) {
    const preview = stage.firstElementChild;
    const hero = preview.querySelector('.hero');
    const copy = preview.querySelector('.hero-copy');
    const shot = preview.querySelector('.shot');
    const slides = [...shot.querySelectorAll('img')];
    const role = preview.querySelector('.role-text');
    const project = preview.querySelector('.project-link');
    const category = preview.querySelector('.project-category');
    const next = preview.querySelector('.hero-next');
    const handoff = preview.querySelector('.handoff');
    const abort = new AbortController();
    const { signal } = abort;
    let roleIndex = 0;
    let letters = roles[0].length;
    let deleting = true;
    let roleWait = 0;
    let slideIndex = concept.image;
    let activeSlide = 0;
    let slideWait = 0;
    let visible = true;
    let frame = 0;
    let last = performance.now();

    function setSlide(index, initial = false) {
      const item = images[index];
      if (!initial) activeSlide = 1 - activeSlide;
      const image = slides[activeSlide];
      function show() {
        if (signal.aborted) return;
        image.dataset.visible = '';
        slides[1 - activeSlide].removeAttribute('data-visible');
        project.textContent = item.name;
        project.href = '../index.html#' + item.anchor;
        category.textContent = item.category;
      }
      image.src = '../images/' + item.file;
      if (initial || image.complete) show();
      else image.addEventListener('load', show, { once: true, signal });
    }

    function animateExit() {
      frame = 0;
      if (paused || reduced.matches) {
        copy.style.removeProperty('--exit-x');
        copy.style.removeProperty('--exit-y');
        copy.style.removeProperty('--exit-opacity');
        shot.style.removeProperty('--exit-media');
        return;
      }
      const bounds = hero.getBoundingClientRect();
      const end = Math.min(1, Math.max(0, -bounds.top / Math.max(1, bounds.height * .72)));
      copy.style.setProperty('--exit-x', concept.exit[0] * end + 'px');
      copy.style.setProperty('--exit-y', concept.exit[1] * end + 'px');
      copy.style.setProperty('--exit-opacity', 1 - .62 * end);
      shot.style.setProperty('--exit-media', 1 + concept.exit[2] * end);
    }

    function requestExit() {
      if (!frame) frame = requestAnimationFrame(animateExit);
    }

    function updateMotion() {
      preview.classList.toggle('paused', paused || reduced.matches || !visible || document.hidden);
      requestExit();
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateMotion();
    });
    observer.observe(hero);
    addEventListener('scroll', requestExit, { passive: true, signal });
    document.addEventListener('visibilitychange', updateMotion, { signal });
    reduced.addEventListener('change', updateMotion, { signal });
    motion.addEventListener('click', updateMotion, { signal });
    next.addEventListener('click', (event) => {
      event.preventDefault();
      handoff.focus({ preventScroll: true });
      handoff.scrollIntoView({ behavior: reduced.matches || paused ? 'instant' : 'smooth' });
    }, { signal });

    setSlide(slideIndex, true);
    updateMotion();
    if (!paused && !reduced.matches) hero.classList.add('running');
    const clock = setInterval(() => {
      const now = performance.now();
      const delta = Math.min(100, now - last);
      last = now;
      if (paused || reduced.matches || !visible || document.hidden) return;
      roleWait -= delta;
      slideWait += delta;
      if (slideWait >= 7300) {
        slideWait = 0;
        slideIndex = (slideIndex + 1) % images.length;
        setSlide(slideIndex);
      }
      if (roleWait > 0) return;
      if (deleting && letters === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        roleWait = 190;
      } else if (!deleting && letters === roles[roleIndex].length) {
        deleting = true;
        roleWait = 1700;
      } else {
        letters += deleting ? -1 : 1;
        role.textContent = roles[roleIndex].slice(0, letters);
        roleWait = deleting ? 45 : 73;
      }
    }, 30);
    roleWait = 1720;

    return () => {
      clearInterval(clock);
      cancelAnimationFrame(frame);
      observer.disconnect();
      abort.abort();
    };
  }

  function mount(index) {
    cleanup();
    cancelAnimationFrame(pendingMount);
    stage.replaceChildren();
    pendingMount = requestAnimationFrame(() => {
      stage.innerHTML = markup(concepts[index]);
      cleanup = startPreview(concepts[index]);
    });
  }

  function setActive(index, scroll = false) {
    if (index < 0 || index >= concepts.length) return;
    current = index;
    const concept = concepts[index];
    buttons.forEach((button, i) => {
      button.toggleAttribute('data-active', i === index);
      if (i === index) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    moveHighlight();
    const url = new URL(location);
    url.searchParams.set('v', index + 1);
    history.replaceState(null, '', url);
    document.getElementById('study-title').textContent = String(index + 1).padStart(2, '0') + ' · ' + concept.name;
    document.getElementById('study-summary').textContent = concept.summary;
    mount(index);
    if (scroll) document.querySelector('.lab-study').scrollIntoView({ behavior: 'instant' });
  }

  function setViewport(width) {
    if (width) stage.style.setProperty('--preview-width', width + 'px');
    else stage.style.removeProperty('--preview-width');
  }

  function replay() {
    mount(current);
    document.querySelector('.lab-study').scrollIntoView({ behavior: 'instant' });
  }

  function renderComparisons() {
    const list = document.getElementById('comparison-list');
    concepts.forEach((concept, i) => {
      const article = document.createElement('article');
      article.innerHTML = '<div><h3>' + String(i + 1).padStart(2, '0') + ' · ' + concept.name +
        '</h3><button type="button">Preview ' + concept.name + '</button></div><div><p>' + concept.review +
        '</p><dl><dt>Mobile</dt><dd>' + concept.mobile + '</dd><dt>Entrance</dt><dd>' + concept.entry +
        '</dd><dt>Idle</dt><dd>' + concept.idle + '</dd><dt>Exit</dt><dd>' + concept.leave + '</dd></dl></div>';
      article.querySelector('button').addEventListener('click', () => setActive(i, true));
      list.append(article);
    });
  }

  buttons.forEach((button, i) => button.addEventListener('click', () => setActive(i)));
  picker.querySelector('.proto-picker-replay').addEventListener('click', replay);
  viewport.addEventListener('change', () => setViewport(viewport.value));
  motion.addEventListener('click', () => {
    paused = !paused;
    motion.setAttribute('aria-pressed', String(paused));
    motion.textContent = paused ? 'Resume motion' : 'Pause motion';
  });
  addEventListener('resize', moveHighlight);
  document.addEventListener('keydown', (event) => {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) || event.target.isContentEditable ||
      event.metaKey || event.ctrlKey || event.altKey) return;
    const number = Number(event.key);
    if (number >= 1 && number <= concepts.length) setActive(number - 1);
    else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      setActive((current + direction + concepts.length) % concepts.length);
    } else if (event.key.toLowerCase() === 'r') replay();
  });

  renderComparisons();
  const requested = Number(new URLSearchParams(location.search).get('v'));
  setActive(Number.isInteger(requested) && requested >= 1 && requested <= concepts.length ? requested - 1 : 0);
  requestAnimationFrame(() => requestAnimationFrame(() => picker.setAttribute('data-ready', '')));
})();
