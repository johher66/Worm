
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GRID_COLS, GRID_ROWS, INITIAL_SPEED, MIN_SPEED, SPEED_INCREMENT } from '../constants';
import { GameConfig, Point, SimulationState } from '../types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number; // 1 to 0
  size: number;
  color: string;
}

interface WormCanvasProps {
  state: SimulationState;
  config: GameConfig;
  onComplete: () => void;
}

const WormCanvas: React.FC<WormCanvasProps> = ({ state, config, onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [path, setPath] = useState<Point[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentSpeed, setCurrentSpeed] = useState(INITIAL_SPEED);
  
  const timerRef = useRef<number | null>(null);
  const stateRef = useRef(state);
  const currentIndexRef = useRef(currentIndex);
  const particlesRef = useRef<Particle[]>([]);
  const requestRef = useRef<number | null>(null);

  // Sync refs for the timer loop and animation loop
  useEffect(() => {
    stateRef.current = state;
    currentIndexRef.current = currentIndex;
  }, [state, currentIndex]);

  /**
   * Warnsdorff's Heuristic based DFS for Hamiltonian Path.
   */
  const generateHamiltonianPath = useCallback(() => {
    const fullPath: Point[] = [];
    const visited = Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(false));
    
    const corners = [
      { x: 0, y: 0 },
      { x: GRID_COLS - 1, y: 0 },
      { x: 0, y: GRID_ROWS - 1 },
      { x: GRID_COLS - 1, y: GRID_ROWS - 1 }
    ];
    let curr = corners[Math.floor(Math.random() * corners.length)];
    
    const stack: Point[] = [curr];
    visited[curr.y][curr.x] = true;
    fullPath.push(curr);

    const getValidNeighbors = (p: Point) => {
      const neighbors: Point[] = [];
      const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
      for (const [dx, dy] of dirs) {
        const nx = p.x + dx;
        const ny = p.y + dy;
        if (nx >= 0 && nx < GRID_COLS && ny >= 0 && ny < GRID_ROWS && !visited[ny][nx]) {
          neighbors.push({ x: nx, y: ny });
        }
      }
      return neighbors;
    };

    const getBestNeighbor = (p: Point) => {
      const neighbors = getValidNeighbors(p);
      if (neighbors.length === 0) return null;
      neighbors.sort((a, b) => {
        const degA = getValidNeighbors(a).length;
        const degB = getValidNeighbors(b).length;
        return degA !== degB ? degA - degB : Math.random() - 0.5;
      });
      return neighbors[0];
    };

    while (stack.length > 0 && fullPath.length < GRID_COLS * GRID_ROWS) {
      const next = getBestNeighbor(curr);
      if (next) {
        visited[next.y][next.x] = true;
        stack.push(next);
        fullPath.push(next);
        curr = next;
      } else {
        curr = stack.pop()!;
      }
    }
    return fullPath;
  }, []);

  useEffect(() => {
    setPath(generateHamiltonianPath());
  }, [generateHamiltonianPath]);

  // Handle particle spawning on index change
  useEffect(() => {
    if (path.length > 0 && currentIndex > 0) {
      const p = path[currentIndex];
      const themeColors = config.currentTheme.colors.slice(0, config.colorCount);
      const color = themeColors[currentIndex % themeColors.length];
      
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      const cellW = 1080 / GRID_COLS;
      const cellH = 1920 / GRID_ROWS;
      const centerX = p.x * cellW + cellW / 2;
      const centerY = p.y * cellH + cellH / 2;

      // Spawn particles
      const count = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < count; i++) {
        particlesRef.current.push({
          x: centerX,
          y: centerY,
          vx: (Math.random() - 0.5) * 6,
          vy: (Math.random() - 0.5) * 6,
          life: 1.0,
          size: Math.random() * 8 + 4,
          color: color
        });
      }
    }
  }, [currentIndex, path, config]);

  // Logic Loop: Worm Step
  useEffect(() => {
    if (state !== SimulationState.RUNNING || path.length === 0) {
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    const logicStep = () => {
      if (stateRef.current !== SimulationState.RUNNING) return;

      if (currentIndexRef.current >= path.length - 1) {
        onComplete();
        return;
      }

      setCurrentIndex(prev => prev + 1);

      setCurrentSpeed(prev => {
        const factor = 1 - (config.speedFactor / 15);
        const nextSpeed = prev * (SPEED_INCREMENT + (factor * 0.005));
        return Math.max(nextSpeed, MIN_SPEED);
      });

      timerRef.current = window.setTimeout(logicStep, currentSpeed);
    };

    timerRef.current = window.setTimeout(logicStep, currentSpeed);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [state, path.length, onComplete, config.speedFactor, currentSpeed]);

  // Render Loop: Frame Animation
  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 1080;
    const height = 1920;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;

    const cellW = width / GRID_COLS;
    const cellH = height / GRID_ROWS;
    
    // Radius adjusted to 0.65 to ensure clear spacing (no overlap)
    const radius = (Math.min(cellW, cellH) / 2) * 0.65; 

    // Clear background
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, width, height);

    // Subtle Grid
    ctx.strokeStyle = '#0f0f0f';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_COLS; i++) {
      ctx.beginPath(); ctx.moveTo(i * cellW, 0); ctx.lineTo(i * cellW, height); ctx.stroke();
    }
    for (let j = 0; j <= GRID_ROWS; j++) {
      ctx.beginPath(); ctx.moveTo(0, j * cellH); ctx.lineTo(width, j * cellH); ctx.stroke();
    }

    // Draw Trail (Discrete Circles)
    const themeColors = config.currentTheme.colors.slice(0, config.colorCount);
    const cIdx = currentIndexRef.current;

    for (let i = 0; i <= cIdx; i++) {
      const p = path[i];
      if (!p) continue;
      const color = themeColors[i % themeColors.length];
      const centerX = p.x * cellW + cellW / 2;
      const centerY = p.y * cellH + cellH / 2;

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.fill();

      // Head Highlight
      if (i === cIdx) {
        ctx.save();
        ctx.shadowBlur = 60;
        ctx.shadowColor = color;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius * 1.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Update and Draw Particles
    particlesRef.current = particlesRef.current.filter(p => p.life > 0);
    particlesRef.current.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.025; // Fade speed
      
      if (p.life > 0) {
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    });

    requestRef.current = requestAnimationFrame(renderFrame);
  }, [path, config]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(renderFrame);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [renderFrame]);

  return (
    <canvas 
      ref={canvasRef}
      className="w-full h-full block bg-black"
      style={{ imageRendering: 'auto' }}
    />
  );
};

export default WormCanvas;
