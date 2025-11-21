import React from 'react';
import { Player, Coordinate } from '../types';
import { BOARD_SIZE } from '../constants';

interface BoardProps {
  board: Player[][];
  onCellClick: (row: number, col: number) => void;
  winningLine: Coordinate[] | null;
  lastMove: Coordinate | null;
  isLocked: boolean;
}

const Board: React.FC<BoardProps> = ({ board, onCellClick, winningLine, lastMove, isLocked }) => {
  
  // Helper to determine if a cell is part of the winning line
  const isWinningCell = (r: number, c: number) => {
    return winningLine?.some(coord => coord.row === r && coord.col === c);
  };

  return (
    <div className="relative p-1 sm:p-3 bg-[#dcb35c] rounded-lg shadow-2xl border-4 border-[#8e6b36] select-none">
      {/* Grid Lines Overlay */}
      <div 
        className="grid relative z-0"
        style={{
          gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)`,
          gridTemplateRows: `repeat(${BOARD_SIZE}, 1fr)`,
          width: '100%',
          aspectRatio: '1/1',
        }}
      >
        {board.map((row, rIndex) => (
          row.map((_, cIndex) => {
            // Determine grid line styles (corners, edges, center)
            const isTop = rIndex === 0;
            const isBottom = rIndex === BOARD_SIZE - 1;
            const isLeft = cIndex === 0;
            const isRight = cIndex === BOARD_SIZE - 1;
            
            // Center dots (star points) for standard Gomoku board
            const isStarPoint = 
              (rIndex === 3 || rIndex === 7 || rIndex === 11) && 
              (cIndex === 3 || cIndex === 7 || cIndex === 11);

            return (
              <div 
                key={`${rIndex}-${cIndex}`}
                className="relative flex items-center justify-center cursor-pointer"
                onClick={() => !isLocked && onCellClick(rIndex, cIndex)}
              >
                {/* Horizontal Line */}
                <div className={`absolute h-px bg-stone-800 w-full ${isLeft ? 'left-1/2 w-1/2' : ''} ${isRight ? 'right-1/2 w-1/2' : ''}`} />
                {/* Vertical Line */}
                <div className={`absolute w-px bg-stone-800 h-full ${isTop ? 'top-1/2 h-1/2' : ''} ${isBottom ? 'bottom-1/2 h-1/2' : ''}`} />
                
                {/* Star Point (Small dot) */}
                {isStarPoint && (
                  <div className="absolute w-1.5 h-1.5 bg-stone-900 rounded-full z-0" />
                )}

                {/* Game Piece (Invisible hit area when empty, visible piece when full) */}
                <div 
                   className={`
                     relative z-10 w-[85%] h-[85%] rounded-full shadow-md transition-transform duration-200 ease-out
                     ${board[rIndex][cIndex] === Player.None ? 'opacity-0 hover:opacity-20 hover:bg-black hover:scale-75' : 'opacity-100 scale-100'}
                     ${board[rIndex][cIndex] === Player.Black 
                        ? 'bg-gradient-to-br from-stone-700 to-black' 
                        : board[rIndex][cIndex] === Player.White 
                          ? 'bg-gradient-to-br from-white to-stone-300' 
                          : ''}
                   `}
                >
                   {/* Last Move Marker */}
                   {lastMove?.row === rIndex && lastMove?.col === cIndex && board[rIndex][cIndex] !== Player.None && (
                     <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 sm:w-3 sm:h-3 rounded-full ${board[rIndex][cIndex] === Player.Black ? 'bg-white/50' : 'bg-black/50'}`} />
                   )}
                   
                   {/* Winning Highlight */}
                   {isWinningCell(rIndex, cIndex) && (
                     <div className="absolute inset-0 rounded-full ring-2 ring-red-500 ring-offset-2 animate-pulse" />
                   )}
                </div>
              </div>
            );
          })
        ))}
      </div>
    </div>
  );
};

export default Board;
