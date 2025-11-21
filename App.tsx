import React, { useState, useEffect, useCallback } from 'react';
import Board from './components/Board';
import GameInfo from './components/GameInfo';
import { createEmptyBoard, checkWin, checkDraw } from './utils/gameLogic';
import { getAiMove } from './services/aiService';
import { Player, Coordinate, Move, GameState } from './types';

function App() {
  const [gameState, setGameState] = useState<GameState>({
    board: createEmptyBoard(),
    currentPlayer: Player.Black, // Black goes first
    winner: null,
    winningLine: null,
    history: [],
    isAiThinking: false,
    gameStatus: 'idle',
    difficulty: 'easy'
  });

  const [aiThought, setAiThought] = useState<string>("");

  // Handler for user click
  const handleCellClick = useCallback(async (row: number, col: number) => {
    // Basic validation
    if (gameState.gameStatus === 'ended' || gameState.isAiThinking) return;
    if (gameState.board[row][col] !== Player.None) return;

    // Start game if idle
    if (gameState.gameStatus === 'idle') {
      setGameState(prev => ({ ...prev, gameStatus: 'playing' }));
    }

    // Apply User Move
    const newBoard = gameState.board.map(r => [...r]);
    newBoard[row][col] = gameState.currentPlayer;

    const newHistory = [...gameState.history, { row, col, player: gameState.currentPlayer }];
    
    // Check Win/Draw for User
    const winningLine = checkWin(newBoard, { row, col }, gameState.currentPlayer);
    if (winningLine) {
      setGameState(prev => ({
        ...prev,
        board: newBoard,
        winner: prev.currentPlayer,
        winningLine,
        history: newHistory,
        gameStatus: 'ended'
      }));
      return;
    }

    if (checkDraw(newBoard)) {
      setGameState(prev => ({
        ...prev,
        board: newBoard,
        gameStatus: 'ended'
      }));
      return;
    }

    // Switch turn to AI
    setGameState(prev => ({
      ...prev,
      board: newBoard,
      history: newHistory,
      currentPlayer: Player.White,
      isAiThinking: true,
      gameStatus: 'playing'
    }));

  }, [gameState]);

  // Effect to trigger AI move
  useEffect(() => {
    if (gameState.currentPlayer === Player.White && gameState.gameStatus === 'playing' && !gameState.winner) {
      
      const makeAiMove = async () => {
        try {
          const lastMove = gameState.history.length > 0 ? gameState.history[gameState.history.length - 1] : null;
          
          setAiThought("Thinking...");
          
          const aiResponse = await getAiMove(gameState.board, gameState.difficulty, lastMove);
          
          setAiThought(aiResponse.thought || "Interesting move...");

          const { row, col } = aiResponse;

          setGameState(prev => {
            // Safety check if user reset game while AI was thinking
            if (prev.gameStatus !== 'playing') return prev;

            const newBoard = prev.board.map(r => [...r]);
            newBoard[row][col] = Player.White;
            const newHistory = [...prev.history, { row, col, player: Player.White }];

            const winningLine = checkWin(newBoard, { row, col }, Player.White);
            
            return {
              ...prev,
              board: newBoard,
              history: newHistory,
              winner: winningLine ? Player.White : null,
              winningLine: winningLine,
              gameStatus: winningLine ? 'ended' : 'playing',
              currentPlayer: Player.Black,
              isAiThinking: false
            };
          });

          // Check draw after AI move update (needs to be checked on the new state, but for simplicity we check logic here)
          // Ideally we check inside the setState, but let's assume getAiMove returns valid move for now.

        } catch (error) {
          console.error("AI Move Failed", error);
          setAiThought("I got confused. Please restart.");
          setGameState(prev => ({ ...prev, isAiThinking: false }));
        }
      };

      makeAiMove();
    }
  }, [gameState.currentPlayer, gameState.gameStatus, gameState.board, gameState.difficulty, gameState.history, gameState.winner]);


  const resetGame = () => {
    setGameState({
      board: createEmptyBoard(),
      currentPlayer: Player.Black,
      winner: null,
      winningLine: null,
      history: [],
      isAiThinking: false,
      gameStatus: 'idle',
      difficulty: gameState.difficulty // Preserve difficulty
    });
    setAiThought("");
  };

  const lastMove = gameState.history.length > 0 ? gameState.history[gameState.history.length - 1] : null;

  return (
    <div className="min-h-screen bg-stone-100 wood-texture flex flex-col items-center py-8 px-4 font-sans">
      
      <header className="mb-8 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-stone-800 tracking-tight mb-2 drop-shadow-sm">
          Zen Gomoku
        </h1>
        <p className="text-stone-600 font-medium">Challenge the AI Grandmaster</p>
      </header>

      <main className="flex flex-col lg:flex-row items-start gap-8 lg:gap-12 w-full max-w-6xl justify-center">
        
        {/* The Board Area */}
        <div className="flex-shrink-0 w-full max-w-[600px] aspect-square mx-auto lg:mx-0">
          <Board 
            board={gameState.board} 
            onCellClick={handleCellClick}
            winningLine={gameState.winningLine}
            lastMove={lastMove}
            isLocked={gameState.isAiThinking || gameState.gameStatus === 'ended'}
          />
        </div>

        {/* Sidebar Controls */}
        <div className="w-full lg:w-auto flex justify-center lg:block">
           <GameInfo 
             currentPlayer={gameState.currentPlayer}
             gameStatus={gameState.gameStatus}
             winner={gameState.winner}
             aiThought={aiThought}
             onNewGame={resetGame}
             difficulty={gameState.difficulty}
             setDifficulty={(d) => setGameState(prev => ({...prev, difficulty: d}))}
           />
        </div>

      </main>

      <footer className="mt-12 text-stone-500 text-sm">
        Powered by Google Gemini 2.5 Flash
      </footer>
    </div>
  );
}

export default App;
