import React from 'react';
import { Player } from '../types';

interface GameInfoProps {
  currentPlayer: Player;
  gameStatus: 'idle' | 'playing' | 'ended';
  winner: Player | null;
  aiThought: string;
  onNewGame: () => void;
  difficulty: 'easy' | 'hard';
  setDifficulty: (d: 'easy' | 'hard') => void;
}

const GameInfo: React.FC<GameInfoProps> = ({ 
  currentPlayer, 
  gameStatus, 
  winner, 
  aiThought, 
  onNewGame,
  difficulty,
  setDifficulty
}) => {
  
  return (
    <div className="flex flex-col gap-6 bg-white p-6 rounded-xl shadow-lg border border-stone-200 w-full lg:w-80">
      
      <div className="text-center">
        <h2 className="text-2xl font-bold text-stone-800 mb-2">Status</h2>
        {gameStatus === 'ended' ? (
          <div className={`text-xl font-bold ${winner === Player.Black ? 'text-stone-900' : 'text-amber-600'}`}>
            {winner === Player.Black ? "🏆 You Won!" : "🤖 AI Won!"}
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2 text-lg">
            <span className="text-stone-500">Turn:</span>
            <span className={`font-semibold px-3 py-1 rounded-full flex items-center gap-2 ${currentPlayer === Player.Black ? 'bg-stone-800 text-white' : 'bg-stone-200 text-stone-800 border border-stone-300'}`}>
              <span className={`w-3 h-3 rounded-full ${currentPlayer === Player.Black ? 'bg-white' : 'bg-black'}`}></span>
              {currentPlayer === Player.Black ? "You (Black)" : "AI (White)"}
            </span>
          </div>
        )}
      </div>

      <div className="border-t border-stone-100 pt-4">
        <label className="block text-sm font-medium text-stone-600 mb-2">Difficulty</label>
        <div className="flex bg-stone-100 rounded-lg p-1">
          <button
            onClick={() => gameStatus === 'idle' && setDifficulty('easy')}
            disabled={gameStatus !== 'idle'}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${difficulty === 'easy' ? 'bg-white shadow text-stone-800' : 'text-stone-400 hover:text-stone-600'} disabled:opacity-50`}
          >
            Casual
          </button>
          <button
            onClick={() => gameStatus === 'idle' && setDifficulty('hard')}
            disabled={gameStatus !== 'idle'}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${difficulty === 'hard' ? 'bg-white shadow text-red-600' : 'text-stone-400 hover:text-stone-600'} disabled:opacity-50`}
          >
            Grandmaster
          </button>
        </div>
      </div>

      <button
        onClick={onNewGame}
        className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 px-4 rounded-lg shadow transition-colors active:scale-95"
      >
        {gameStatus === 'idle' ? 'Start Game' : 'Restart Game'}
      </button>

      {/* AI Thought Bubble */}
      <div className="bg-stone-50 p-4 rounded-lg border border-stone-200 min-h-[100px]">
        <h3 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">AI Reasoning</h3>
        <p className="text-sm text-stone-600 italic leading-relaxed">
          {aiThought || "The AI is waiting for your move..."}
        </p>
      </div>
    </div>
  );
};

export default GameInfo;
