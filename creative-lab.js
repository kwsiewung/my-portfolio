(() => {
  const lab = document.getElementById('skills');
  const game = lab.querySelector('.lab-game');
  const rabbit = game.querySelector('.lab-rabbit');
  const code = lab.querySelector('[data-lab-code]');
  const source = code.textContent.trim();
  const preview = lab.querySelector('.lab-web-preview');
  const explore = preview.querySelector('[data-lab-explore]');
  const webStatus = lab.querySelector('[data-web-status]');
  const data = lab.querySelector('.lab-data');
  const form = data.querySelector('.lab-data-form');
  const recordName = form.elements.record;
  const submit = form.querySelector('[type="submit"]');
  const table = data.querySelector('tbody');
  const dataStatus = data.querySelector('[data-data-status]');
  const count = data.querySelector('[data-lab-count]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const initialRecords = ['SarawakMart', 'Paw Heroes', 'Auction System'];
  const spriteRabbit = createAnimalSprite(rabbit, 'rabbit', 76);
  const spriteBird = createAnimalSprite(lab.querySelector('.lab-bird'), 'bird', 57);
  const spriteCat = createAnimalSprite(lab.querySelector('.lab-cat'), 'cat', 85);
  const keys = new Set();
  const held = new Map();
  const keyDirection = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 };
  let frames = 0;
  let lastFrame = 0;
  let visible = false;
  let canAnimate = false;
  let journeyOwnsArrival = false;
  let time = 0;
  let typing = null;
  let explored = false;
  let nextWander = 8;
  let wanderTo = 0;
  let pulse = 0;
  let width = 0;
  let x = 0;
  let y = 0;
  let vx = 0;
  let vy = 0;
  let facing = 1;
  let records = [];
  let nextId = 1;
  let editingId = null;

  function playWeb() {
    if (typing) finishWeb(false);
    preview.removeAttribute('data-running');
    if (!canAnimate) {
      finishWeb(false);
      return;
    }
    typing = { elapsed: 0, written: 0 };
    code.textContent = '';
    preview.setAttribute('data-building', '');
    explore.disabled = true;
    requestFrame();
  }

  function finishWeb(animate) {
    typing = null;
    code.textContent = source;
    preview.removeAttribute('data-building');
    explore.disabled = false;
    preview.toggleAttribute('data-running', animate);
    webStatus.textContent = 'Website preview ready.';
  }

  function updateTyping(dt) {
    if (!typing) return;
    typing.elapsed += dt;
    const written = Math.min(source.length, Math.floor(typing.elapsed * 103));
    if (written === typing.written) return;
    if (written === source.length) {
      finishWeb(true);
    } else {
      typing.written = written;
      code.textContent = source.slice(0, written);
    }
  }

  lab.querySelector('[data-lab-run]').addEventListener('click', playWeb);
  lab.querySelector('[data-lab-theme]').addEventListener('change', (event) => {
    preview.dataset.theme = event.target.value;
    webStatus.textContent = event.target.selectedOptions[0].textContent + ' theme applied.';
  });
  explore.addEventListener('click', () => {
    explored = !explored;
    preview.querySelector('.lab-preview-content p').textContent = explored ? 'You opened the preview.' : 'Responsive by design.';
    explore.textContent = explored ? 'Back' : 'Explore';
  });

  function buttonFor(action, record) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.recordAction = action.toLowerCase();
    button.dataset.recordId = String(record.id);
    button.textContent = action;
    button.setAttribute('aria-label', action + ' ' + record.name);
    return button;
  }

  function renderRecords() {
    table.replaceChildren(...records.map((record) => {
      const row = document.createElement('tr');
      row.insertCell().textContent = String(record.id).padStart(2, '0');
      row.insertCell().textContent = record.name;
      row.insertCell().append(buttonFor('Edit', record), buttonFor('Delete', record));
      return row;
    }));
    count.value = String(records.length);
  }

  function resetEditor() {
    editingId = null;
    recordName.value = '';
    recordName.setCustomValidity('');
    submit.textContent = 'Insert';
  }

  function resetRecords() {
    records = initialRecords.map((name, i) => ({ id: i + 1, name }));
    nextId = initialRecords.length + 1;
    resetEditor();
    renderRecords();
  }

  function transfer() {
    if (!canAnimate) return;
    pulse = .65;
    data.removeAttribute('data-transfer');
    data.querySelector('.lab-database').getAnimations().forEach((animation) => animation.cancel());
    data.setAttribute('data-transfer', '');
    requestFrame();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = recordName.value.trim();
    if (!name) {
      recordName.setCustomValidity('Enter a record name.');
      recordName.reportValidity();
      return;
    }
    const existing = records.find((record) => record.id === editingId);
    if (existing) existing.name = name;
    else records.push({ id: nextId++, name });
    renderRecords();
    resetEditor();
    dataStatus.textContent = 'Record ' + (existing ? 'updated' : 'inserted') + '. ' + records.length + ' sample records.';
    if (!existing) {
      const list = table.closest('.lab-table-wrap');
      list.scrollTop = list.scrollHeight;
    }
    transfer();
  });
  form.addEventListener('reset', (event) => {
    event.preventDefault();
    resetRecords();
    dataStatus.textContent = 'Sample records reset.';
  });
  recordName.addEventListener('input', () => recordName.setCustomValidity(''));
  table.addEventListener('click', (event) => {
    const button = event.target.closest('[data-record-action]');
    if (!button) return;
    const id = Number(button.dataset.recordId);
    const record = records.find((item) => item.id === id);
    if (!record) return;
    if (button.dataset.recordAction === 'edit') {
      editingId = id;
      recordName.value = record.name;
      recordName.setCustomValidity('');
      submit.textContent = 'Save';
      recordName.focus({ preventScroll: true });
      recordName.select();
      return;
    }
    const index = records.indexOf(record);
    records.splice(index, 1);
    if (editingId === id) resetEditor();
    renderRecords();
    dataStatus.textContent = 'Record deleted. ' + records.length + ' sample records.';
    const neighbor = records[Math.min(index, records.length - 1)];
    (neighbor ? table.querySelector('[data-record-id="' + neighbor.id + '"][data-record-action="delete"]') : recordName)
      .focus({ preventScroll: true });
    transfer();
  });

  function measureGame() {
    const nextWidth = game.clientWidth;
    if (!nextWidth) return;
    x = width ? x / width * nextWidth : nextWidth * .48;
    width = nextWidth;
    wanderTo = x;
    paintRabbit();
  }

  function paintRabbit() {
    rabbit.style.transform = 'translate(' + x + 'px,' + -y + 'px)';
    game.toggleAttribute('data-near-flower', canAnimate && y < 2 && Math.abs(x - width * .77) < 24);
  }

  function moveIntent() {
    const keyboard = [...keys].reduce((sum, key) => sum + keyDirection[key], 0);
    const touch = [...held.values()].reduce((sum, direction) => sum + direction, 0);
    return Math.sign(keyboard + touch);
  }

  function takeControl() {
    nextWander = time + 9;
    wanderTo = x;
    requestFrame();
  }

  function jump() {
    if (y > 0 || vy > 0) return;
    vy = 253;
    takeControl();
  }

  function moveRabbit(dt) {
    const manual = moveIntent();
    if (canAnimate && !manual && y === 0 && time >= nextWander) {
      const shift = x < width / 2 ? 24 : -24;
      wanderTo = Math.max(34, Math.min(width - 34, x + shift));
      nextWander = time + 10;
    }
    const wander = canAnimate && !manual && Math.abs(wanderTo - x) > 3 && y === 0;
    const target = manual * 138 || (wander ? Math.sign(wanderTo - x) * 32 : 0);
    vx += (target - vx) * Math.min(1, 15 * dt);
    if (!target && Math.abs(vx) < 2) vx = 0;
    if (target) facing = Math.sign(target);
    x = Math.max(32, Math.min(width - 32, x + vx * dt));
    if (y > 0 || vy > 0) {
      y += vy * dt;
      vy -= 968 * dt;
      if (y <= 0) { y = 0; vy = 0; }
    }
    const moving = Math.abs(vx) > 5;
    spriteRabbit(y > 0 ? 'jump' : moving ? 'hop' : 'idle', canAnimate || moving || y > 0 ? dt : 0, facing);
    paintRabbit();
  }

  game.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key in keyDirection) {
      event.preventDefault();
      keys.add(key);
      takeControl();
    } else if (key === ' ') {
      event.preventDefault();
      if (!event.repeat) jump();
    }
  });
  game.addEventListener('keyup', (event) => keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key));
  game.addEventListener('blur', () => keys.clear());
  for (const button of lab.querySelectorAll('[data-game-control]')) {
    const action = button.dataset.gameControl;
    const direction = action === 'left' ? -1 : 1;
    button.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || action === 'jump') return;
      button.setPointerCapture(event.pointerId);
      held.set(event.pointerId, direction);
      vx = 109 * direction;
      takeControl();
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(type, (event) => held.delete(event.pointerId));
    }
    button.addEventListener('click', (event) => {
      if (action === 'jump') jump();
      else if (event.detail === 0) {
        vx = 183 * direction;
        facing = direction;
        takeControl();
      }
    });
  }
  addEventListener('blur', () => { keys.clear(); held.clear(); });

  function requestFrame() {
    if (frames || !visible || document.hidden) return;
    if (canAnimate || keys.size || held.size || vx || vy || y) frames = requestAnimationFrame(tick);
  }

  function tick(now) {
    frames = 0;
    const dt = lastFrame ? Math.min(.034, (now - lastFrame) / 1000) : 0;
    lastFrame = now;
    if (canAnimate) {
      time += dt;
      updateTyping(dt);
      if (!journeyOwnsArrival) spriteBird('idle', dt, 1);
      spriteCat('sleep', dt, -1);
      if (pulse > 0) {
        pulse -= dt;
        if (pulse <= 0) data.removeAttribute('data-transfer');
      }
    }
    if (dt > 0 && !journeyOwnsArrival) moveRabbit(dt);
    requestFrame();
    if (!frames) lastFrame = 0;
  }

  function syncMotion() {
    canAnimate = visible && !reduced.matches && !document.hidden && !document.documentElement.hasAttribute('data-ambient-paused');
    lab.toggleAttribute('data-lab-visible', canAnimate);
    if (canAnimate && !journeyOwnsArrival) lab.setAttribute('data-lab-seen', '');
    if (!canAnimate) {
      if (typing) finishWeb(false);
      preview.removeAttribute('data-running');
      data.removeAttribute('data-transfer');
      pulse = 0;
      wanderTo = x;
    }
    if (!visible || document.hidden) {
      cancelAnimationFrame(frames);
      frames = lastFrame = 0;
      keys.clear();
      held.clear();
      vx = vy = y = 0;
      paintRabbit();
    } else requestFrame();
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncMotion();
  }, { rootMargin: '-30px 0px -4% 0px' }).observe(lab);
  new ResizeObserver(measureGame).observe(game);
  addEventListener('ambientpreferencechange', syncMotion);
  lab.addEventListener('workshophandoff', ({ detail }) => {
    journeyOwnsArrival = detail.active;
    if (!detail.active && detail.arrived) {
      facing = detail.facing;
      spriteRabbit('idle', 0, facing);
      // The journey already revealed the workshop as it moved into view.
      lab.setAttribute('data-lab-seen', '');
      lab.setAttribute('data-lab-arrived', '');
      nextWander = time + 7;
    }
    syncMotion();
  });
  reduced.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
  spriteBird('idle', 0, 1);
  spriteCat('sleep', 0, -1);
  spriteRabbit('idle', 0, 1);
  measureGame();
  resetRecords();
})();
