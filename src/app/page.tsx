"use client";

import { useState } from 'react';
import GameBoard from '@/components/game-board';
import LevelGenerator from '@/components/level-generator';
import EnemyAiConfigurator from '@/components/enemy-ai-configurator';
import { Coins, Gamepad2 } from 'lucide-react';

const initialLevel = `
#########################
#                       #
# P      E              #
#       ####            #
#                       #
#     E                 #
#   #####    P          #
#E                      #
#########################
`.trim();


export default function Home() {
  const [level, setLevel] = useState<string>(initialLevel);
  const [score, setScore] =useState(0);
  const [key, setKey] = useState(Date.now());

  const handleLevelGenerated = (newLevel: string) => {
    setLevel(newLevel);
    setScore(0);
    setKey(Date.now());
  };
  
  const handleGameReset = () => {
     setScore(0);
     setKey(Date.now());
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
        <div className="flex items-center gap-2">
            <Gamepad2 className="h-6 w-6 text-primary" />
            <h1 className="font-headline text-xl font-bold text-foreground">Adventure Jumper</h1>
        </div>
        <div className="ml-auto flex items-center gap-4">
            <div className="flex items-center gap-2 rounded-full bg-accent/20 px-4 py-2">
                <Coins className="h-5 w-5 text-accent" />
                <span className="text-lg font-semibold text-foreground">{score}</span>
            </div>
        </div>
      </header>
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
          <div className="flex flex-col items-center justify-center rounded-xl border-4 border-primary/20 bg-primary/5 p-4">
            <GameBoard key={key} levelLayout={level} score={score} setScore={setScore} onGameOver={handleGameReset} />
          </div>
          <div className="flex flex-col gap-8">
            <LevelGenerator onLevelGenerated={handleLevelGenerated} />
            <EnemyAiConfigurator />
          </div>
        </div>
      </main>
    </div>
  );
}
