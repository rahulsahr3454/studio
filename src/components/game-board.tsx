"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Gem, BotIcon, Skull } from 'lucide-react';
import { Button } from './ui/button';

const CELL_SIZE = 40;
const GRAVITY = 0.6;
const JUMP_STRENGTH = -12;
const MOVE_SPEED = 4;
const ENEMY_DEFEAT_BOUNCE = -5;

const Ground = () => <div className="w-full h-full bg-slate-600 border-b-4 border-slate-800 rounded-sm" />;
const PowerUp = () => (
  <div className="flex h-full w-full items-center justify-center">
    <Gem className="h-8 w-8 animate-pulse text-accent drop-shadow-lg" data-ai-hint="diamond gem" />
  </div>
);
const Enemy = React.memo(({ id, onDefeat }: { id: string; onDefeat: (id: string) => void }) => (
    <div className="flex h-full w-full items-center justify-center">
        <BotIcon className="h-9 w-9 animate-enemy-bob text-destructive drop-shadow-lg" data-ai-hint="robot monster"/>
    </div>
));
Enemy.displayName = "Enemy";

const Player = React.forwardRef<HTMLDivElement>((props, ref) => (
  <div ref={ref} className="absolute h-10 w-10 rounded-lg border-b-4 border-blue-700 bg-primary" style={{ willChange: 'transform' }} />
));
Player.displayName = "Player";

type LevelItem = { id: string; type: 'E' | 'P'; x: number; y: number };

export default function GameBoard({ levelLayout, score, setScore, onGameOver }: { levelLayout: string; score: number, setScore: React.Dispatch<React.SetStateAction<number>>; onGameOver: () => void; }) {
    const [grid, setGrid] = useState(() => levelLayout.split('\n').map(row => row.split('')));
    const [items, setItems] = useState<LevelItem[]>([]);
    const [gameState, setGameState] = useState<'playing' | 'game-over'>('playing');

    useEffect(() => {
        const newItems: LevelItem[] = [];
        const newGrid = levelLayout.split('\n').map(row => row.split(''));
        newGrid.forEach((row, y) => {
            row.forEach((cell, x) => {
                if (cell === 'E' || cell === 'P') {
                    newItems.push({ id: `${x}-${y}`, type: cell, x, y });
                    newGrid[y][x] = ' '; 
                }
            });
        });
        setItems(newItems);
        setGrid(newGrid);
        setGameState('playing');
    }, [levelLayout]);

    const playerRef = useRef<HTMLDivElement>(null);
    const playerState = useRef({ x: CELL_SIZE * 1.5, y: CELL_SIZE, vx: 0, vy: 0, onGround: false });
    const keys = useRef<{ [key: string]: boolean }>({});
    const gameLoopId = useRef<number>();

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = true; if (e.key === ' ') e.preventDefault(); };
        const handleKeyUp = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        
        for (let y = 1; y < grid.length -1; y++) {
            for (let x = 1; x < grid[y].length -1; x++) {
                if (grid[y][x] === ' ' && grid[y+1]?.[x] === '#') {
                    playerState.current.x = x * CELL_SIZE;
                    playerState.current.y = y * CELL_SIZE;
                    return () => {
                        window.removeEventListener('keydown', handleKeyDown);
                        window.removeEventListener('keyup', handleKeyUp);
                    };
                }
            }
        }
        
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [grid]);

    const handleDefeatEnemy = useCallback((id: string) => {
        setItems(prev => prev.filter(item => item.id !== id));
        setScore(s => s + 50);
        playerState.current.vy = ENEMY_DEFEAT_BOUNCE;
    }, [setScore]);
    
    const gameLoop = useCallback(() => {
        if (!playerRef.current || gameState !== 'playing') return;
        
        const p = playerState.current;
        if (keys.current['a'] || keys.current['arrowleft']) p.vx = -MOVE_SPEED;
        else if (keys.current['d'] || keys.current['arrowright']) p.vx = MOVE_SPEED;
        else p.vx = 0;
        
        if ((keys.current['w'] || keys.current['arrowup'] || keys.current[' ']) && p.onGround) {
            p.vy = JUMP_STRENGTH;
            p.onGround = false;
        }

        p.vy += GRAVITY;
        let nextX = p.x + p.vx;
        let nextY = p.y + p.vy;
        p.onGround = false;

        const getBoundingBox = (x: number, y: number) => ({ left: x, right: x + CELL_SIZE, top: y, bottom: y + CELL_SIZE });
        const playerBox = getBoundingBox(nextX, nextY);

        const gridStartX = Math.max(0, Math.floor(playerBox.left / CELL_SIZE));
        const gridEndX = Math.min(grid[0].length - 1, Math.floor(playerBox.right / CELL_SIZE));
        const gridStartY = Math.max(0, Math.floor(playerBox.top / CELL_SIZE));
        const gridEndY = Math.min(grid.length - 1, Math.floor(playerBox.bottom / CELL_SIZE));

        for (let y = gridStartY; y <= gridEndY; y++) {
            for (let x = gridStartX; x <= gridEndX; x++) {
                if (grid[y]?.[x] === '#') {
                    const tileBox = getBoundingBox(x * CELL_SIZE, y * CELL_SIZE);
                    const overlapX = Math.min(playerBox.right, tileBox.right) - Math.max(playerBox.left, tileBox.left);
                    const overlapY = Math.min(playerBox.bottom, tileBox.bottom) - Math.max(playerBox.top, tileBox.top);

                    if (overlapY < overlapX) {
                        if (p.vy > 0 && playerBox.top < tileBox.top) {
                            nextY = tileBox.top - CELL_SIZE; p.vy = 0; p.onGround = true;
                        } else if (p.vy < 0 && playerBox.bottom > tileBox.bottom) {
                            nextY = tileBox.bottom; p.vy = 0;
                        }
                    } else {
                        if (p.vx > 0 && playerBox.left < tileBox.left) {
                            nextX = tileBox.left - CELL_SIZE; p.vx = 0;
                        } else if (p.vx < 0 && playerBox.right > tileBox.right) {
                            nextX = tileBox.right; p.vx = 0;
                        }
                    }
                }
            }
        }
        
        const finalPlayerBox = getBoundingBox(nextX, nextY);
        items.forEach(item => {
            const itemBox = getBoundingBox(item.x * CELL_SIZE, item.y * CELL_SIZE);
            if (finalPlayerBox.right > itemBox.left && finalPlayerBox.left < itemBox.right && finalPlayerBox.bottom > itemBox.top && finalPlayerBox.top < itemBox.bottom) {
                if (item.type === 'P') {
                    setScore(s => s + 10);
                    setItems(prev => prev.filter(i => i.id !== item.id));
                } else if (item.type === 'E') {
                    if (p.vy > 0 && finalPlayerBox.bottom - itemBox.top < 20) {
                        handleDefeatEnemy(item.id);
                    } else {
                        setGameState('game-over');
                    }
                }
            }
        });
        
        p.x = nextX;
        p.y = nextY;
        
        if (p.y > grid.length * CELL_SIZE) setGameState('game-over');

        playerRef.current.style.transform = `translate(${p.x}px, ${p.y}px)`;
        gameLoopId.current = requestAnimationFrame(gameLoop);
    }, [grid, items, gameState, handleDefeatEnemy, setScore]);

    useEffect(() => {
        gameLoopId.current = requestAnimationFrame(gameLoop);
        return () => { if (gameLoopId.current) cancelAnimationFrame(gameLoopId.current); };
    }, [gameLoop]);

    const gameWidth = (grid[0]?.length || 20) * CELL_SIZE;
    const gameHeight = (grid.length || 10) * CELL_SIZE;

    return (
        <div className="relative overflow-hidden rounded-lg bg-background/50 shadow-inner" style={{ width: gameWidth, height: gameHeight }} tabIndex={0}>
            {grid.map((row, y) => row.map((cell, x) => cell === '#' && (
                <div key={`${x}-${y}`} className="absolute h-10 w-10" style={{ left: x * CELL_SIZE, top: y * CELL_SIZE }}>
                    <Ground />
                </div>
            )))}
            {items.map(item => (
                <div key={item.id} className="absolute h-10 w-10" style={{ left: item.x * CELL_SIZE, top: item.y * CELL_SIZE }}>
                    {item.type === 'P' && <PowerUp />}
                    {item.type === 'E' && <Enemy id={item.id} onDefeat={handleDefeatEnemy} />}
                </div>
            ))}
            {gameState === 'playing' ? (
                <Player ref={playerRef} />
            ) : (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/70">
                    <Skull className="h-16 w-16 text-destructive" />
                    <h2 className="mt-4 text-4xl font-bold text-white">Game Over</h2>
                    <Button onClick={onGameOver} className="mt-6">Try Again</Button>
                </div>
            )}
        </div>
    );
}
