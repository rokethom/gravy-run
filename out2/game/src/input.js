// input.js — keyboard and mouse, read as intentions rather than raw keys: the game asks "is jump
// held", "was duck tapped", "is the pointer down", so the turkey feels the same on both.

export function createInput(canvas) {
  const held = new Set();
  const pressedThisFrame = new Set();
  let pointerDown = false;
  let pointerJumpQueued = false;

  const CODE_ALIASES = {
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
    ArrowUp: 'up',
    KeyW: 'up',
    Space: 'up',
    ArrowDown: 'down',
    KeyS: 'down',
    ShiftLeft: 'dash',
    ShiftRight: 'dash',
    KeyP: 'pause',
    Escape: 'pause',
    KeyR: 'restart',
    Enter: 'enter',
  };

  const onKeyDown = (event) => {
    const action = CODE_ALIASES[event.code];
    if (!action) return;
    if (event.code === 'Space' || event.code.startsWith('Arrow')) event.preventDefault();
    if (!held.has(action)) pressedThisFrame.add(action);
    held.add(action);
  };

  const onKeyUp = (event) => {
    const action = CODE_ALIASES[event.code];
    if (action) held.delete(action);
  };

  const onPointerDown = (event) => {
    pointerDown = true;
    pointerJumpQueued = true;
    pressedThisFrame.add('up');
    held.add('up');
    if (event.pointerId !== undefined && canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        /* a pointer that already left: nothing to capture */
      }
    }
  };

  const onPointerUp = () => {
    pointerDown = false;
    held.delete('up');
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', () => {
    held.clear();
    pointerDown = false;
  });
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);

  return {
    isDown: (action) => held.has(action) || (action === 'up' && pointerDown),
    wasPressed: (action) => pressedThisFrame.has(action),
    takePointerJump() {
      const queued = pointerJumpQueued;
      pointerJumpQueued = false;
      return queued;
    },
    endFrame() {
      pressedThisFrame.clear();
    },
    // A synthetic press, used by the screenshot scenes to hold a key down without a hand.
    forceDown(action) {
      held.add(action);
    },
  };
}
