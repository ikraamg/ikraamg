// Ensō Fighters — Input Manager
// Supports keyboard, gamepad, touch, and mouse for up to 4 players

class InputManager {
  constructor() {
    this.players = [];
    this.gamepads = {};
    this.keyStates = {};
    this.mouseState = { x: 0, y: 0, buttons: {} };
    this.touchState = {};
    this.isTouchDevice = false;

    // Default control mappings for each player
    this.defaultMappings = [
      // Player 1: WASD + JKL;
      {
        type: 'keyboard',
        keys: {
          left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS',
          attack: 'KeyJ', special: 'KeyK', jump: 'KeyL', guard: 'Semicolon',
          start: 'Enter'
        }
      },
      // Player 2: Arrows + Numpad
      {
        type: 'keyboard',
        keys: {
          left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown',
          attack: 'Numpad1', special: 'Numpad2', jump: 'Numpad3', guard: 'Numpad0',
          start: 'Enter'
        }
      },
      // Player 3: Gamepad 0 (first connected)
      {
        type: 'gamepad',
        index: 0,
        buttons: {
          attack: 0,    // A / Cross
          special: 2,   // X / Square
          jump: 1,      // B / Circle
          guard: 3,     // Y / Triangle
          start: 9      // Start
        },
        axes: { horizontal: 0, vertical: 1 },
        deadzone: 0.3
      },
      // Player 4: Gamepad 1
      {
        type: 'gamepad',
        index: 1,
        buttons: {
          attack: 0, special: 2, jump: 1, guard: 3, start: 9
        },
        axes: { horizontal: 0, vertical: 1 },
        deadzone: 0.3
      }
    ];

    this.mappings = this.loadMappings() || this.defaultMappings.map(m => ({ ...m }));
    this.setupListeners();
    this.detectTouch();
  }

  loadMappings() {
    try {
      const saved = localStorage.getItem('enso_controls');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Ensure we have all 4 mappings
        while (parsed.length < 4) {
          parsed.push(this.defaultMappings[parsed.length]);
        }
        return parsed;
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  saveMappings() {
    try {
      localStorage.setItem('enso_controls', JSON.stringify(this.mappings));
    } catch (e) { /* ignore */ }
  }

  setMapping(playerIndex, mapping) {
    this.mappings[playerIndex] = mapping;
    this.saveMappings();
  }

  resetMappings() {
    this.mappings = this.defaultMappings.map(m => JSON.parse(JSON.stringify(m)));
    this.saveMappings();
  }

  detectTouch() {
    this.isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (this.isTouchDevice) {
      const touchEl = document.getElementById('touch-controls');
      if (touchEl) touchEl.classList.remove('hidden');
    }
  }

  setupListeners() {
    // Keyboard
    window.addEventListener('keydown', (e) => {
      this.keyStates[e.code] = true;
      e.preventDefault();
    });
    window.addEventListener('keyup', (e) => {
      this.keyStates[e.code] = false;
      e.preventDefault();
    });

    // Gamepad connect/disconnect
    window.addEventListener('gamepadconnected', (e) => {
      this.gamepads[e.gamepad.index] = true;
      console.log(`Gamepad connected: ${e.gamepad.id}`);
    });
    window.addEventListener('gamepaddisconnected', (e) => {
      delete this.gamepads[e.gamepad.index];
    });

    // Mouse
    window.addEventListener('mousemove', (e) => {
      this.mouseState.x = e.clientX;
      this.mouseState.y = e.clientY;
    });
    window.addEventListener('mousedown', (e) => {
      this.mouseState.buttons[e.button] = true;
    });
    window.addEventListener('mouseup', (e) => {
      this.mouseState.buttons[e.button] = false;
    });

    // Touch (for virtual controls)
    this.setupTouchControls();
  }

  setupTouchControls() {
    const dpad = document.getElementById('touch-dpad');
    const actions = document.getElementById('touch-actions');

    if (!dpad || !actions) return;

    // D-Pad touch handling
    const dpadBtns = dpad.querySelectorAll('.dpad-btn');
    dpadBtns.forEach(btn => {
      const dir = btn.dataset.dir;
      btn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.touchState[dir] = true;
        btn.classList.add('pressed');
      });
      btn.addEventListener('touchend', (e) => {
        e.preventDefault();
        this.touchState[dir] = false;
        btn.classList.remove('pressed');
      });
      btn.addEventListener('touchcancel', (e) => {
        this.touchState[dir] = false;
        btn.classList.remove('pressed');
      });
    });

    // Action buttons
    const actionBtns = actions.querySelectorAll('.action-btn');
    actionBtns.forEach(btn => {
      const action = btn.dataset.action;
      btn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.touchState[action] = true;
        btn.classList.add('pressed');
      });
      btn.addEventListener('touchend', (e) => {
        e.preventDefault();
        this.touchState[action] = false;
        btn.classList.remove('pressed');
      });
      btn.addEventListener('touchcancel', (e) => {
        this.touchState[action] = false;
        btn.classList.remove('pressed');
      });
    });
  }

  // Get input state for a player
  getInput(playerIndex) {
    const mapping = this.mappings[playerIndex];
    if (!mapping) return this.emptyInput();

    switch (mapping.type) {
      case 'keyboard':
        return this.getKeyboardInput(mapping);
      case 'gamepad':
        return this.getGamepadInput(mapping);
      case 'touch':
        return this.getTouchInput();
      case 'mouse':
        return this.getMouseInput(mapping);
      default:
        return this.emptyInput();
    }
  }

  getKeyboardInput(mapping) {
    const k = mapping.keys;
    return {
      left: !!this.keyStates[k.left],
      right: !!this.keyStates[k.right],
      up: !!this.keyStates[k.up],
      down: !!this.keyStates[k.down],
      attack: !!this.keyStates[k.attack],
      special: !!this.keyStates[k.special],
      jump: !!this.keyStates[k.jump],
      guard: !!this.keyStates[k.guard],
      start: !!this.keyStates[k.start]
    };
  }

  getGamepadInput(mapping) {
    const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = gamepads[mapping.index];
    if (!gp) return this.emptyInput();

    const dz = mapping.deadzone || 0.3;
    const hAxis = gp.axes[mapping.axes.horizontal] || 0;
    const vAxis = gp.axes[mapping.axes.vertical] || 0;

    // Also check d-pad buttons (12-15 on standard mapping)
    const dpadUp = gp.buttons[12] ? gp.buttons[12].pressed : false;
    const dpadDown = gp.buttons[13] ? gp.buttons[13].pressed : false;
    const dpadLeft = gp.buttons[14] ? gp.buttons[14].pressed : false;
    const dpadRight = gp.buttons[15] ? gp.buttons[15].pressed : false;

    return {
      left: hAxis < -dz || dpadLeft,
      right: hAxis > dz || dpadRight,
      up: vAxis < -dz || dpadUp,
      down: vAxis > dz || dpadDown,
      attack: gp.buttons[mapping.buttons.attack] ? gp.buttons[mapping.buttons.attack].pressed : false,
      special: gp.buttons[mapping.buttons.special] ? gp.buttons[mapping.buttons.special].pressed : false,
      jump: gp.buttons[mapping.buttons.jump] ? gp.buttons[mapping.buttons.jump].pressed : false,
      guard: gp.buttons[mapping.buttons.guard] ? gp.buttons[mapping.buttons.guard].pressed : false,
      start: gp.buttons[mapping.buttons.start] ? gp.buttons[mapping.buttons.start].pressed : false
    };
  }

  getTouchInput() {
    return {
      left: !!this.touchState.left,
      right: !!this.touchState.right,
      up: !!this.touchState.up,
      down: !!this.touchState.down,
      attack: !!this.touchState.attack,
      special: !!this.touchState.special,
      jump: !!this.touchState.jump,
      guard: !!this.touchState.guard,
      start: false
    };
  }

  getMouseInput(mapping) {
    // Mouse-based control: click to attack, right-click special, etc.
    return {
      left: !!this.keyStates['KeyA'],
      right: !!this.keyStates['KeyD'],
      up: !!this.keyStates['KeyW'],
      down: !!this.keyStates['KeyS'],
      attack: !!this.mouseState.buttons[0],
      special: !!this.mouseState.buttons[2],
      jump: !!this.keyStates['Space'],
      guard: !!this.mouseState.buttons[1],
      start: !!this.keyStates['Escape']
    };
  }

  emptyInput() {
    return {
      left: false, right: false, up: false, down: false,
      attack: false, special: false, jump: false, guard: false,
      start: false
    };
  }

  // Check for any key/button press (for menus)
  anyKeyPressed() {
    for (const key in this.keyStates) {
      if (this.keyStates[key]) return key;
    }
    return null;
  }

  // Check if a gamepad button was just pressed
  isGamepadConnected(index) {
    const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
    return !!gamepads[index];
  }

  getConnectedGamepads() {
    const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
    const connected = [];
    for (let i = 0; i < gamepads.length; i++) {
      if (gamepads[i]) connected.push(i);
    }
    return connected;
  }

  // For control remapping: wait for next key press
  waitForKey() {
    return new Promise((resolve) => {
      const handler = (e) => {
        e.preventDefault();
        window.removeEventListener('keydown', handler);
        resolve({ type: 'keyboard', code: e.code, label: e.code });
      };
      window.addEventListener('keydown', handler);
    });
  }

  // For control remapping: wait for next gamepad button
  waitForGamepadButton(gpIndex) {
    return new Promise((resolve) => {
      const check = () => {
        const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
        const gp = gamepads[gpIndex];
        if (!gp) {
          requestAnimationFrame(check);
          return;
        }
        for (let i = 0; i < gp.buttons.length; i++) {
          if (gp.buttons[i].pressed) {
            resolve({ type: 'gamepad', button: i, label: `Button ${i}` });
            return;
          }
        }
        requestAnimationFrame(check);
      };
      check();
    });
  }

  // Friendly key name for display
  getKeyName(code) {
    const names = {
      'KeyA': 'A', 'KeyB': 'B', 'KeyC': 'C', 'KeyD': 'D',
      'KeyE': 'E', 'KeyF': 'F', 'KeyG': 'G', 'KeyH': 'H',
      'KeyI': 'I', 'KeyJ': 'J', 'KeyK': 'K', 'KeyL': 'L',
      'KeyM': 'M', 'KeyN': 'N', 'KeyO': 'O', 'KeyP': 'P',
      'KeyQ': 'Q', 'KeyR': 'R', 'KeyS': 'S', 'KeyT': 'T',
      'KeyU': 'U', 'KeyV': 'V', 'KeyW': 'W', 'KeyX': 'X',
      'KeyY': 'Y', 'KeyZ': 'Z',
      'Digit0': '0', 'Digit1': '1', 'Digit2': '2', 'Digit3': '3',
      'Digit4': '4', 'Digit5': '5', 'Digit6': '6', 'Digit7': '7',
      'Digit8': '8', 'Digit9': '9',
      'ArrowLeft': 'Left', 'ArrowRight': 'Right',
      'ArrowUp': 'Up', 'ArrowDown': 'Down',
      'Space': 'Space', 'Enter': 'Enter', 'Escape': 'Esc',
      'ShiftLeft': 'L-Shift', 'ShiftRight': 'R-Shift',
      'ControlLeft': 'L-Ctrl', 'ControlRight': 'R-Ctrl',
      'AltLeft': 'L-Alt', 'AltRight': 'R-Alt',
      'Semicolon': ';', 'Quote': "'", 'Comma': ',', 'Period': '.',
      'Slash': '/', 'Backslash': '\\', 'BracketLeft': '[', 'BracketRight': ']',
      'Numpad0': 'Num0', 'Numpad1': 'Num1', 'Numpad2': 'Num2',
      'Numpad3': 'Num3', 'Numpad4': 'Num4', 'Numpad5': 'Num5',
      'Numpad6': 'Num6', 'Numpad7': 'Num7', 'Numpad8': 'Num8',
      'Numpad9': 'Num9', 'Tab': 'Tab', 'Backspace': 'Back',
      'Delete': 'Del', 'Home': 'Home', 'End': 'End',
      'PageUp': 'PgUp', 'PageDown': 'PgDn'
    };
    return names[code] || code;
  }
}
