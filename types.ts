export enum Player {
  None = 0,
  Black = 1, // User usually plays Black (moves first)
  White = 2, // AI usually plays White
}

export interface Coordinate {
  row: number;
  col: number;
}

export interface Move extends Coordinate {
  player: Player;
}

export interface GameState {
  board: Player[][];
  currentPlayer: Player;
  winner: Player | null;
  winningLine: Coordinate[] | null;
  history: Move[];
  isAiThinking: boolean;
  gameStatus: 'idle' | 'playing' | 'ended';
  difficulty: 'easy' | 'hard';
}

export interface AiMoveResponse {
  row: number;
  col: number;
  thought?: string;
}
