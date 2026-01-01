
import { ColorTheme } from './types';

export const GRID_COLS = 18; // Reduced from 27 to make segments larger
export const GRID_ROWS = 32; // Reduced from 48 to maintain 9:16 ratio
// 18/32 = 9/16. Larger cells = larger circles.

export const DEFAULT_THEMES: ColorTheme[] = [
  {
    name: 'Cyberpunk',
    colors: ['#ff00ff', '#00ffff', '#ffff00', '#ff0000', '#00ff00']
  },
  {
    name: 'Ocean',
    colors: ['#0077be', '#00a8e8', '#48cae4', '#90e0ef', '#ade8f4']
  },
  {
    name: 'Sunset',
    colors: ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93']
  },
  {
    name: 'Grayscale',
    colors: ['#ffffff', '#cccccc', '#999999', '#666666', '#333333']
  }
];

export const INITIAL_SPEED = 120; // Slightly slower initial speed for larger segments
export const MIN_SPEED = 5; // Minimum speed
export const SPEED_INCREMENT = 0.98; // Acceleration curve
