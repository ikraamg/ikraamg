// Ensō Fighters — Constants
const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;
const FIXED_TIMESTEP = 1000 / 60; // 60 Hz physics
const MAX_PLAYERS = 4;
const GRAVITY = 0.55;
const GROUND_FRICTION = 0.82;
const AIR_FRICTION = 0.95;

// Fighter defaults
const FIGHTER_WIDTH = 40;
const FIGHTER_HEIGHT = 64;
const FIGHTER_SPEED = 3.5;
const JUMP_FORCE = -10;
const MAX_HP = 100;
const MAX_ENERGY = 100;
const ENERGY_REGEN = 0.08;

// Combat
const ATTACK_COOLDOWN = 300;    // ms
const COMBO_WINDOW = 500;       // ms for combo chain
const GUARD_DAMAGE_MULT = 0.2;
const HITSTUN_BASE = 200;       // ms
const KNOCKBACK_BASE = 5;

// Game states
const STATE = {
  TITLE: 'title',
  CHAR_SELECT: 'charSelect',
  MAP_SELECT: 'mapSelect',
  CONTROLS: 'controls',
  FIGHTING: 'fighting',
  PAUSED: 'paused',
  ROUND_END: 'roundEnd',
  RESULTS: 'results'
};

// Directions
const DIR = { LEFT: -1, RIGHT: 1 };

// Input actions
const ACTIONS = {
  LEFT: 'left',
  RIGHT: 'right',
  UP: 'up',
  DOWN: 'down',
  ATTACK: 'attack',
  SPECIAL: 'special',
  JUMP: 'jump',
  GUARD: 'guard',
  START: 'start',
  SELECT: 'select'
};

// Colors - Zen palette
const ZEN = {
  ink: '#1a1a2e',
  paper: '#f0e6d3',
  warmWhite: '#faf3e8',
  bamboo: '#4a7c59',
  cherry: '#c94c4c',
  gold: '#c9a959',
  water: '#5b8fa8',
  stone: '#8b8b83',
  night: '#16213e',
  dusk: '#2d3561',
  cloud: '#d4c5a9',
  blood: '#8b2500',
  spirit: '#e8d5b7',
  void: '#0f0f1a'
};
