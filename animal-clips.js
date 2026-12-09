// Runtime projection of the selected Living World animation.json clips.
const livingWorldClips = {
  mouse: {
    'idle': { frameWidth: 512, frameHeight: 384, columns: 3, rows: 2, frameCount: 6, fps: 4, loop: true, anchor: {"x": 348, "y": 322}, path: "animals/mouse/idle.webp" },
    'walk': { frameWidth: 512, frameHeight: 384, columns: 4, rows: 2, frameCount: 8, fps: 10, loop: true, anchor: {"x": 348, "y": 322}, path: "animals/mouse/walk.webp" },
    'run': { frameWidth: 512, frameHeight: 384, columns: 4, rows: 2, frameCount: 8, fps: 12.5, loop: true, anchor: {"x": 348, "y": 322}, path: "animals/mouse/run.webp" },
    'sniff': { frameWidth: 512, frameHeight: 384, columns: 3, rows: 2, frameCount: 6, fps: 5, loop: true, anchor: {"x": 348, "y": 322}, path: "animals/mouse/sniff.webp" },
  },
  cat: {
    'idle': { frameWidth: 544, frameHeight: 448, columns: 3, rows: 2, frameCount: 6, fps: 4, loop: true, anchor: {"x": 354, "y": 400}, path: "animals/cat/idle.webp" },
    'walk': { frameWidth: 544, frameHeight: 448, columns: 4, rows: 2, frameCount: 8, fps: 9.090909, loop: true, anchor: {"x": 354, "y": 400}, path: "animals/cat/walk.webp" },
    'run': { frameWidth: 544, frameHeight: 448, columns: 4, rows: 2, frameCount: 8, fps: 12.5, loop: true, anchor: {"x": 354, "y": 400}, path: "animals/cat/run.webp" },
    'sit': { frameWidth: 544, frameHeight: 448, columns: 2, rows: 2, frameCount: 4, fps: 6.666667, loop: false, anchor: {"x": 354, "y": 400}, path: "animals/cat/sit.webp" },
    'sleep': { frameWidth: 544, frameHeight: 448, columns: 2, rows: 2, frameCount: 4, fps: 3.333333, loop: true, anchor: {"x": 354, "y": 400}, path: "animals/cat/sleep.webp" },
    'look-around': { frameWidth: 544, frameHeight: 448, columns: 3, rows: 2, frameCount: 6, fps: 5.0, loop: true, anchor: {"x": 354, "y": 400}, path: "animals/cat/look-around.webp" },
  },
  dog: {
    'idle': { frameWidth: 544, frameHeight: 448, columns: 2, rows: 2, frameCount: 4, fps: 4.0, loop: true, anchor: {"x": 272, "y": 400}, path: "animals/dog/idle.webp" },
    'walk': { frameWidth: 544, frameHeight: 448, columns: 3, rows: 2, frameCount: 6, fps: 8.333333, loop: true, anchor: {"x": 272, "y": 400}, path: "animals/dog/walk.webp" },
    'run': { frameWidth: 544, frameHeight: 448, columns: 2, rows: 2, frameCount: 4, fps: 11.111111, loop: true, anchor: {"x": 272, "y": 400}, path: "animals/dog/run.webp" },
    'tail-wag': { frameWidth: 544, frameHeight: 448, columns: 2, rows: 2, frameCount: 4, fps: 9.090909, loop: true, anchor: {"x": 272, "y": 400}, path: "animals/dog/tail-wag.webp" },
    'playful-jump': { frameWidth: 544, frameHeight: 448, columns: 3, rows: 2, frameCount: 6, fps: 8.333333, loop: false, anchor: {"x": 272, "y": 400}, path: "animals/dog/playful-jump.webp" },
  },
  rabbit: {
    'idle': { frameWidth: 512, frameHeight: 448, columns: 2, rows: 2, frameCount: 4, fps: 4.0, loop: true, anchor: {"x": 256, "y": 404}, path: "animals/rabbit/idle.webp" },
    'hop': { frameWidth: 512, frameHeight: 448, columns: 3, rows: 2, frameCount: 6, fps: 7.692308, loop: true, anchor: {"x": 256, "y": 404}, path: "animals/rabbit/hop.webp" },
    'jump': { frameWidth: 512, frameHeight: 448, columns: 3, rows: 2, frameCount: 6, fps: 8.333333, loop: false, anchor: {"x": 256, "y": 404}, path: "animals/rabbit/jump.webp" },
  },
  turtle: {
    'idle': { frameWidth: 512, frameHeight: 384, columns: 2, rows: 2, frameCount: 4, fps: 4.0, loop: true, anchor: {"x": 207, "y": 322}, path: "animals/turtle/idle.webp" },
    'slow-walk': { frameWidth: 512, frameHeight: 384, columns: 4, rows: 2, frameCount: 8, fps: 5.882353, loop: true, anchor: {"x": 207, "y": 322}, path: "animals/turtle/slow-walk.webp" },
    'rest': { frameWidth: 512, frameHeight: 384, columns: 2, rows: 2, frameCount: 4, fps: 2.857143, loop: true, anchor: {"x": 207, "y": 322}, path: "animals/turtle/rest.webp" },
  },
  elephant: {
    'idle': { frameWidth: 544, frameHeight: 448, columns: 2, rows: 2, frameCount: 4, fps: 3.333333, loop: true, anchor: {"x": 272, "y": 400}, path: "animals/elephant/idle.webp" },
    'heavy-walk': { frameWidth: 544, frameHeight: 448, columns: 3, rows: 2, frameCount: 6, fps: 5.263158, loop: true, anchor: {"x": 272, "y": 400}, path: "animals/elephant/heavy-walk.webp" },
  },
  bird: {
    'idle': { frameWidth: 512, frameHeight: 416, columns: 3, rows: 2, frameCount: 6, fps: 4, loop: true, anchor: {"x": 286, "y": 394}, path: "animals/bird/idle.webp" },
    'fly': { frameWidth: 512, frameHeight: 416, columns: 2, rows: 2, frameCount: 4, fps: 10.0, loop: true, anchor: {"x": 256, "y": 208}, path: "animals/bird/fly.webp" },
    'glide': { frameWidth: 512, frameHeight: 416, columns: 2, rows: 2, frameCount: 4, fps: 5.0, loop: true, anchor: {"x": 256, "y": 208}, path: "animals/bird/glide.webp" },
    'land': { frameWidth: 512, frameHeight: 416, columns: 2, rows: 2, frameCount: 4, fps: 6.666667, loop: false, anchor: {"x": 256, "y": 394}, path: "animals/bird/land.webp" },
    'take-off': { frameWidth: 512, frameHeight: 416, columns: 2, rows: 2, frameCount: 4, fps: 6.666667, loop: false, anchor: {"x": 256, "y": 394}, path: "animals/bird/take-off.webp" },
  },
};
