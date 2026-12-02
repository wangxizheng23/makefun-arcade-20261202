// Keyboard and mouse state for the courier ship. The game reads this
// object every frame; nothing here knows about the rules or the drawing.

export function makeInput(canvas) {
  const input = {
    keys: new Set(),
    mouseX: 640,
    mouseY: 360,
    mouseDown: false,
    // One-frame edge triggers, consumed by the game loop.
    pressed: new Set(),
    clicked: false,
  };

  function keyName(event) {
    const k = event.key;
    if (k === ' ') return 'Space';
    if (k.length === 1) return k.toLowerCase();
    return k;
  }

  window.addEventListener('keydown', (event) => {
    const name = keyName(event);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(name) || name === ' ') {
      event.preventDefault();
    }
    if (!event.repeat) input.pressed.add(name);
    input.keys.add(name);
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(keyName(event));
  });
  window.addEventListener('blur', () => {
    input.keys.clear();
    input.mouseDown = false;
  });

  function pointerFrom(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = pointerFrom(event);
    input.mouseX = p.x;
    input.mouseY = p.y;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = pointerFrom(event);
    input.mouseX = p.x;
    input.mouseY = p.y;
    input.mouseDown = true;
    input.clicked = true;
  });
  canvas.addEventListener('pointerup', () => {
    input.mouseDown = false;
  });

  input.held = (name) => input.keys.has(name);
  input.wasPressed = (name) => input.pressed.has(name);
  input.endFrame = () => {
    input.pressed.clear();
    input.clicked = false;
  };
  return input;
}

// A fake input for the deterministic screenshot scenes: the autopilot
// steers toward the nearest pod and dashes now and then.
export function makeAutoInput() {
  return {
    keys: new Set(),
    mouseX: 640,
    mouseY: 360,
    mouseDown: false,
    pressed: new Set(),
    clicked: false,
    held: () => false,
    wasPressed: () => false,
    endFrame: () => {},
  };
}
