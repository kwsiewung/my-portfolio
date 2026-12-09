const livingWorldBase = 'assets/living-world/';
const portfolioAnimalSpecies = {
  mouse: { size: 42, speed: 58, mass: .55 },
  cat: { size: 62, speed: 44, mass: 1.2 },
  dog: { size: 66, speed: 65, mass: 1.7 },
  rabbit: { size: 53, speed: 74, mass: .8 },
  turtle: { size: 44, speed: 18, mass: 1.6 },
  elephant: { size: 99, speed: 26, mass: 4.4, impactImmune: true, cooldown: [35, 60] },
  bird: { size: 49, speed: 119, mass: .45, movement: 'flying', impactImmune: true }
};

function createAnimalSprite(parent, species, width) {
  const direction = document.createElement('span');
  direction.className = 'animal-sprite';
  const cell = document.createElement('span');
  cell.className = 'animal-sprite-cell';
  direction.append(cell);
  parent.append(direction);
  const clips = livingWorldClips[species];
  let current;
  let time = 0;
  let previousFrame = -1;
  let cellWidth;
  let cellHeight;

  return (action, dt, facing = 1) => {
    const clip = clips[action] || clips.idle;
    direction.style.scale = facing + ' 1';
    if (clip !== current) {
      current = clip;
      time = 0;
      previousFrame = -1;
      const scale = width / clip.frameWidth;
      cellWidth = width;
      cellHeight = clip.frameHeight * scale;
      cell.style.width = cellWidth + 'px';
      cell.style.height = cellHeight + 'px';
      cell.style.left = -clip.anchor.x * scale + 'px';
      cell.style.top = -(clip.anchor.y < clip.frameHeight * .65 ? clip.anchor.y * scale + cellHeight * .43 : clip.anchor.y * scale) + 'px';
      cell.style.backgroundImage = 'url("' + livingWorldBase + clip.path + '")';
      cell.style.backgroundSize = (cellWidth * clip.columns) + 'px ' + (cellHeight * clip.rows) + 'px';
      parent.dataset.clip = clip === clips[action] ? action : 'idle';
    } else {
      time += dt;
    }
    const position = Math.floor(time * clip.fps);
    const frame = clip.loop ? position % clip.frameCount : Math.min(clip.frameCount - 1, position);
    if (frame === previousFrame) return;
    previousFrame = frame;
    cell.style.backgroundPosition = -(frame % clip.columns) * cellWidth + 'px ' + -Math.floor(frame / clip.columns) * cellHeight + 'px';
  };
}
