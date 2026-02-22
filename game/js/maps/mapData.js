// Ensō Fighters — Map data
// Each map has platforms, visual layers, and atmosphere settings

const Maps = [
  // === 1. SILENT TEMPLE ===
  {
    id: 'temple',
    name: 'Silent Temple',
    subtitle: '静寂の寺',
    type: 'temple',
    width: 1200,
    height: 540,
    spawnPoints: [
      { x: 200, y: 300 },
      { x: 900, y: 300 },
      { x: 400, y: 200 },
      { x: 700, y: 200 }
    ],
    platforms: [
      // Main ground
      { x: 0, y: 460, w: 1200, h: 80, oneWay: false },
      // Temple steps (left)
      { x: 60, y: 400, w: 160, h: 15, oneWay: true },
      { x: 100, y: 340, w: 120, h: 15, oneWay: true },
      // Temple steps (right)
      { x: 980, y: 400, w: 160, h: 15, oneWay: true },
      { x: 1000, y: 340, w: 120, h: 15, oneWay: true },
      // Upper platforms
      { x: 350, y: 300, w: 180, h: 12, oneWay: true },
      { x: 670, y: 300, w: 180, h: 12, oneWay: true },
      // Center high platform
      { x: 500, y: 210, w: 200, h: 12, oneWay: true }
    ],
    colors: {
      sky: ['#2d1b4e', '#4a2d6e', '#7b4a8e'],  // dusk purple gradient
      ground: '#3a2820',
      groundTop: '#5a4030',
      platform: '#6b4423',
      platformTop: '#8b6433'
    }
  },

  // === 2. BAMBOO GROVE ===
  {
    id: 'bamboo',
    name: 'Bamboo Grove',
    subtitle: '竹林',
    type: 'bamboo',
    width: 1400,
    height: 540,
    spawnPoints: [
      { x: 200, y: 350 },
      { x: 1100, y: 350 },
      { x: 500, y: 250 },
      { x: 800, y: 250 }
    ],
    platforms: [
      // Ground (uneven)
      { x: 0, y: 460, w: 500, h: 80, oneWay: false },
      { x: 550, y: 470, w: 300, h: 70, oneWay: false },
      { x: 900, y: 455, w: 500, h: 85, oneWay: false },
      // Bamboo bridges
      { x: 180, y: 360, w: 200, h: 8, oneWay: true },
      { x: 500, y: 320, w: 160, h: 8, oneWay: true },
      { x: 750, y: 350, w: 200, h: 8, oneWay: true },
      { x: 1050, y: 310, w: 180, h: 8, oneWay: true },
      // High branches
      { x: 350, y: 230, w: 140, h: 8, oneWay: true },
      { x: 700, y: 220, w: 160, h: 8, oneWay: true },
      { x: 1000, y: 200, w: 120, h: 8, oneWay: true }
    ],
    colors: {
      sky: ['#e8f0e0', '#d0e0c0', '#b8d0a0'],  // misty green
      ground: '#4a3828',
      groundTop: '#5a4832',
      platform: '#7a9a50',
      platformTop: '#8ab060'
    }
  },

  // === 3. MOUNTAIN PEAK ===
  {
    id: 'mountain',
    name: 'Cloud Peak',
    subtitle: '雲の頂',
    type: 'mountain',
    width: 1000,
    height: 540,
    spawnPoints: [
      { x: 150, y: 300 },
      { x: 800, y: 300 },
      { x: 350, y: 200 },
      { x: 600, y: 200 }
    ],
    platforms: [
      // Rocky ground
      { x: 50, y: 460, w: 350, h: 80, oneWay: false },
      { x: 600, y: 460, w: 350, h: 80, oneWay: false },
      // Gap in middle!
      // Rock ledges
      { x: 100, y: 370, w: 140, h: 16, oneWay: true },
      { x: 760, y: 380, w: 140, h: 16, oneWay: true },
      // Floating rocks
      { x: 350, y: 340, w: 120, h: 20, oneWay: true },
      { x: 530, y: 310, w: 120, h: 20, oneWay: true },
      // Summit
      { x: 400, y: 200, w: 200, h: 16, oneWay: true },
      // Small stepping stones
      { x: 250, y: 260, w: 60, h: 12, oneWay: true },
      { x: 690, y: 250, w: 60, h: 12, oneWay: true }
    ],
    colors: {
      sky: ['#87CEEB', '#B0C4DE', '#D4C5A9'],
      ground: '#696969',
      groundTop: '#808080',
      platform: '#7a7a72',
      platformTop: '#8a8a82'
    }
  },

  // === 4. ZEN GARDEN ===
  {
    id: 'garden',
    name: 'Zen Garden',
    subtitle: '枯山水',
    type: 'garden',
    width: 1100,
    height: 540,
    spawnPoints: [
      { x: 150, y: 380 },
      { x: 900, y: 380 },
      { x: 400, y: 280 },
      { x: 650, y: 280 }
    ],
    platforms: [
      // Raked sand ground (flat)
      { x: 0, y: 460, w: 1100, h: 80, oneWay: false },
      // Stepping stones
      { x: 150, y: 390, w: 100, h: 14, oneWay: true },
      { x: 380, y: 370, w: 100, h: 14, oneWay: true },
      { x: 600, y: 360, w: 100, h: 14, oneWay: true },
      { x: 850, y: 385, w: 100, h: 14, oneWay: true },
      // Stone lanterns (solid)
      { x: 280, y: 310, w: 50, h: 150, oneWay: false },
      { x: 770, y: 310, w: 50, h: 150, oneWay: false },
      // Bridge
      { x: 430, y: 280, w: 240, h: 10, oneWay: true },
      // High observation deck
      { x: 460, y: 180, w: 180, h: 12, oneWay: true }
    ],
    colors: {
      sky: ['#faf3e8', '#f0e6d3', '#e8d5b7'],
      ground: '#d4c5a9',
      groundTop: '#c9b896',
      platform: '#8b8b83',
      platformTop: '#9b9b93'
    }
  },

  // === 5. THE VOID ===
  {
    id: 'void',
    name: 'The Void',
    subtitle: '虚空',
    type: 'void',
    width: 1000,
    height: 540,
    spawnPoints: [
      { x: 200, y: 300 },
      { x: 750, y: 300 },
      { x: 400, y: 150 },
      { x: 600, y: 150 }
    ],
    platforms: [
      // No solid ground — floating platforms only
      // Central arena
      { x: 300, y: 400, w: 400, h: 16, oneWay: true },
      // Side platforms
      { x: 80, y: 350, w: 140, h: 12, oneWay: true },
      { x: 780, y: 350, w: 140, h: 12, oneWay: true },
      // Upper ring
      { x: 200, y: 260, w: 120, h: 10, oneWay: true },
      { x: 440, y: 220, w: 120, h: 10, oneWay: true },
      { x: 680, y: 260, w: 120, h: 10, oneWay: true },
      // Apex
      { x: 420, y: 130, w: 160, h: 10, oneWay: true },
      // Catch platforms (low)
      { x: 150, y: 480, w: 100, h: 10, oneWay: true },
      { x: 450, y: 500, w: 100, h: 10, oneWay: true },
      { x: 750, y: 480, w: 100, h: 10, oneWay: true }
    ],
    colors: {
      sky: ['#0f0f1a', '#16213e', '#1a1a2e'],
      ground: '#1a1a2e',
      groundTop: '#2d2d44',
      platform: '#2d3561',
      platformTop: '#3d4571'
    }
  }
];
