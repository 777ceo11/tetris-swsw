export type PieceType = 'I' | 'J' | 'L' | 'O' | 'S' | 'T' | 'Z';

export interface Piece {
  type: PieceType;
  shape: number[][];
  color: string;
}

export interface Position {
  x: number;
  y: number;
}

export interface GameState {
  board: (string | null)[][];
  activePiece: Piece | null;
  activePosition: Position;
  nextPiece: Piece | null;
  score: number;
  linesCleared: number;
  isPaused: boolean;
  isGameOver: boolean;
  isGameSuccess: boolean;
  startTime: number | null;
  endTime: number | null;
}

export interface Ranking {
  name: string;
  time: number;
}
