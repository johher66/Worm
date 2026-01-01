
export interface Point {
  x: number;
  y: number;
}

export interface ColorTheme {
  name: string;
  colors: string[];
}

export enum SimulationState {
  IDLE = 'IDLE',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED'
}

export interface GameConfig {
  speedFactor: number;
  colorCount: number;
  currentTheme: ColorTheme;
}
