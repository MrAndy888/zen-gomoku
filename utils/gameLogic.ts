import { BOARD_SIZE, WIN_LENGTH } from '../constants';
import { Player, Coordinate } from '../types';

/**
 * Creates an empty 15x15 board.
 */
export const createEmptyBoard = (): Player[][] => {
  return Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(Player.None));
};

/**
 * Checks if a move results in a win.
 * Returns the winning line coordinates if won, otherwise null.
 */
export const checkWin = (board: Player[][], lastMove: Coordinate, player: Player): Coordinate[] | null => {
  const { row, col } = lastMove;
  const directions = [
    [0, 1],   // Horizontal
    [1, 0],   // Vertical
    [1, 1],   // Diagonal \
    [1, -1]   // Diagonal /
  ];

  for (const [dr, dc] of directions) {
    let line: Coordinate[] = [{ row, col }];

    // Check forward direction
    for (let i = 1; i < WIN_LENGTH; i++) {
      const r = row + dr * i;
      const c = col + dc * i;
      if (isValidPos(r, c) && board[r][c] === player) {
        line.push({ row: r, col: c });
      } else {
        break;
      }
    }

    // Check backward direction
    for (let i = 1; i < WIN_LENGTH; i++) {
      const r = row - dr * i;
      const c = col - dc * i;
      if (isValidPos(r, c) && board[r][c] === player) {
        line.push({ row: r, col: c });
      } else {
        break;
      }
    }

    if (line.length >= WIN_LENGTH) {
      return line;
    }
  }

  return null;
};

const isValidPos = (row: number, col: number): boolean => {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
};

/**
 * Checks if the board is completely full (Draw).
 */
export const checkDraw = (board: Player[][]): boolean => {
  return board.every(row => row.every(cell => cell !== Player.None));
};
