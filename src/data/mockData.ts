import { Herd, MigrationCorridor, Highway } from '../types';

export const HIGHWAYS: Highway[] = [
  {
    id: 'nh44',
    name: 'NH44 (Jammu - Srinagar)',
    color: '#3b82f6', // blue
    path: [
      [32.7266, 74.8570], // Jammu
      [32.9000, 75.0500], // Udhampur
      [33.2000, 75.2500], // Ramban
      [33.5000, 75.1500], // Banihal
      [33.5500, 75.1200], // Tunnel
      [33.7311, 75.1487], // Anantnag
      [33.8500, 75.0000], // Pampore
      [34.0837, 74.7973], // Srinagar
    ]
  },
  {
    id: 'nh1',
    name: 'NH1 (Srinagar - Sonamarg)',
    color: '#ef4444', // red
    path: [
      [34.0837, 74.7973], // Srinagar
      [34.1500, 74.8500], // Ganderbal
      [34.2000, 75.0000], // Kangan
      [34.3013, 75.2974], // Sonamarg
    ]
  }
];

export const NAV_ROUTE: [number, number][] = [
  ...HIGHWAYS[0].path, // NH44 segment
  ...HIGHWAYS[1].path.slice(1) // NH1 segment starting from Srinagar
];

export const LIVESTOCK_ROUTE: [number, number][] = [
  [33.1118, 75.3340], // Batote
  [33.2000, 75.2500], // Ramban
  [33.5000, 75.1500], // Banihal
  [33.5937, 75.1585]  // Qazigund
];

export const INITIAL_HERDS: Herd[] = [
  {
    id: 'herd-1',
    type: 'Sheep',
    position: [33.7233, 74.8213], // Near Anantnag
    size: 250,
    direction: 45,
    speed: 3.5,
    lastUpdated: new Date().toISOString(),
    reportedBy: 'Local Shepherd (Verified)',
    status: 'Highway Crossing'
  },
  {
    id: 'herd-2',
    type: 'Sheep',
    position: [33.5133, 75.0213],
    size: 45,
    direction: 120,
    speed: 2.1,
    lastUpdated: new Date().toISOString(),
    reportedBy: 'UGC Report',
    status: 'Grazing'
  },
  {
    id: 'herd-3',
    type: 'Sheep',
    position: [33.8233, 74.5213],
    size: 110,
    direction: 270,
    speed: 4.2,
    lastUpdated: new Date().toISOString(),
    reportedBy: 'Automated Road Cam',
    status: 'In Transit'
  }
];

export const CORRIDORS: MigrationCorridor[] = [
  {
    id: 'cor-1',
    name: 'NH44 Bypass Migration Route',
    intensity: 'High',
    activeSeason: 'April - May',
    path: [
      [33.7233, 74.8213],
      [33.7533, 74.8513],
      [33.7833, 74.8813],
      [33.8133, 74.9113]
    ]
  },
  {
    id: 'cor-2',
    name: 'Mughal Road Corridor',
    intensity: 'Medium',
    activeSeason: 'May - October',
    path: [
      [33.5133, 75.0213],
      [33.5433, 75.0513],
      [33.5733, 75.0813],
      [33.6033, 75.1113]
    ]
  }
];
