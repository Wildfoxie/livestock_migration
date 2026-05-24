export type LivestockType = 'Sheep' | 'Cattle' | 'Goats' | 'Buffalo';

export interface Herd {
  id: string;
  type: LivestockType;
  position: [number, number];
  size: number;
  direction: number; // degrees
  speed: number; // km/h
  lastUpdated: string;
  reportedBy: string;
  status: 'In Transit' | 'Grazing' | 'Resting' | 'Highway Crossing';
}

export interface MigrationCorridor {
  id: string;
  name: string;
  path: [number, number][];
  activeSeason: string;
  intensity: 'Low' | 'Medium' | 'High';
}

export interface MapSettings {
  showHerds: boolean;
  showCorridors: boolean;
  showAlerts: boolean;
  showHighways: boolean;
  showTraffic: boolean;
}

export interface Highway {
  id: string;
  name: string;
  path: [number, number][];
  color: string;
}

export interface NavigationState {
  isActive: boolean;
  startPoint: [number, number];
  endPoint: [number, number];
  currentPos: [number, number];
  progress: number; // 0 to 1
  distance?: string;
  duration?: string;
}
