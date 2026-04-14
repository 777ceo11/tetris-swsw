import { useState, useEffect, useCallback, useRef } from 'react';
import { COLS, ROWS, PIECES, TARGET_LINES } from './constants';
import { GameState, Piece, Position, PieceType } from './types';

const createEmptyBoard = () =>
  Array.from({ length: ROWS }, () => Array(COLS).fill(null));

const getRandomPiece = (): Piece => {
  const types: PieceType[] = ['I', 'J', 'L', 'O', 'S', 'T', 'Z'];
  const type = types[Math.floor(Math.random() * types.length)];
  return PIECES[type];
};

export const useTetris = () => {
  const [gameState, setGameState] = useState<GameState>({
    board: createEmptyBoard(),
    activePiece: null,
    activePosition: { x: 0, y: 0 },
    nextPiece: getRandomPiece(),
    score: 0,
    linesCleared: 0,
    isPaused: false,
    isGameOver: false,
    isGameSuccess: false,
    startTime: null,
    endTime: null,
  });

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const spawnPiece = useCallback(() => {
    setGameState((prev) => {
      const piece = prev.nextPiece || getRandomPiece();
      const pos = { x: Math.floor(COLS / 2) - Math.floor(piece.shape[0].length / 2), y: 0 };
      
      // Check collision on spawn
      if (checkCollision(prev.board, piece, pos)) {
        return { ...prev, isGameOver: true, endTime: Date.now() };
      }

      return {
        ...prev,
        activePiece: piece,
        activePosition: pos,
        nextPiece: getRandomPiece(),
      };
    });
  }, []);

  const checkCollision = (board: (string | null)[][], piece: Piece, pos: Position) => {
    for (let y = 0; y < piece.shape.length; y++) {
      for (let x = 0; x < piece.shape[y].length; x++) {
        if (piece.shape[y][x]) {
          const newX = pos.x + x;
          const newY = pos.y + y;
          if (
            newX < 0 ||
            newX >= COLS ||
            newY >= ROWS ||
            (newY >= 0 && board[newY][newX])
          ) {
            return true;
          }
        }
      }
    }
    return false;
  };

  const rotate = (shape: number[][]) => {
    const newShape = shape[0].map((_, i) => shape.map((row) => row[i]).reverse());
    return newShape;
  };

  const handleRotate = useCallback(() => {
    setGameState((prev) => {
      if (!prev.activePiece || prev.isPaused || prev.isGameOver || prev.isGameSuccess) return prev;
      const newShape = rotate(prev.activePiece.shape);
      const newPiece = { ...prev.activePiece, shape: newShape };
      if (!checkCollision(prev.board, newPiece, prev.activePosition)) {
        return { ...prev, activePiece: newPiece };
      }
      return prev;
    });
  }, []);

  const moveLeft = useCallback(() => {
    setGameState((prev) => {
      if (!prev.activePiece || prev.isPaused || prev.isGameOver || prev.isGameSuccess) return prev;
      const newPos = { ...prev.activePosition, x: prev.activePosition.x - 1 };
      if (!checkCollision(prev.board, prev.activePiece, newPos)) {
        return { ...prev, activePosition: newPos };
      }
      return prev;
    });
  }, []);

  const moveRight = useCallback(() => {
    setGameState((prev) => {
      if (!prev.activePiece || prev.isPaused || prev.isGameOver || prev.isGameSuccess) return prev;
      const newPos = { ...prev.activePosition, x: prev.activePosition.x + 1 };
      if (!checkCollision(prev.board, prev.activePiece, newPos)) {
        return { ...prev, activePosition: newPos };
      }
      return prev;
    });
  }, []);

  const moveDown = useCallback(() => {
    setGameState((prev) => {
      if (!prev.activePiece || prev.isPaused || prev.isGameOver || prev.isGameSuccess) return prev;
      const newPos = { ...prev.activePosition, y: prev.activePosition.y + 1 };
      
      if (!checkCollision(prev.board, prev.activePiece, newPos)) {
        return { ...prev, activePosition: newPos };
      } else {
        // Lock piece
        const newBoard = prev.board.map(row => [...row]);
        prev.activePiece.shape.forEach((row, y) => {
          row.forEach((value, x) => {
            if (value) {
              const boardY = prev.activePosition.y + y;
              const boardX = prev.activePosition.x + x;
              if (boardY >= 0) {
                newBoard[boardY][boardX] = prev.activePiece!.color;
              }
            }
          });
        });

        // Clear lines
        let linesRemoved = 0;
        const filteredBoard = newBoard.filter(row => row.some(cell => cell === null));
        linesRemoved = ROWS - filteredBoard.length;
        const finalBoard = [
          ...Array.from({ length: linesRemoved }, () => Array(COLS).fill(null)),
          ...filteredBoard
        ];

        const totalLinesCleared = prev.linesCleared + linesRemoved;
        const reachedTarget = totalLinesCleared >= TARGET_LINES;

        return {
          ...prev,
          board: finalBoard,
          activePiece: null,
          linesCleared: totalLinesCleared,
          isGameSuccess: reachedTarget,
          endTime: reachedTarget ? Date.now() : null,
        };
      }
    });
  }, []);

  const drop = useCallback(() => {
     moveDown();
  }, [moveDown]);

  const hardDrop = useCallback(() => {
    setGameState((prev) => {
      if (!prev.activePiece || prev.isPaused || prev.isGameOver || prev.isGameSuccess) return prev;
      
      let currentPos = { ...prev.activePosition };
      while (!checkCollision(prev.board, prev.activePiece, { ...currentPos, y: currentPos.y + 1 })) {
        currentPos.y += 1;
      }
      
      // Perform final moveDown at the bottom to trigger locking logic
      // But moveDown uses current state, so I'll return a temporary state for moveDown to use, 
      // or just copy the lock logic here. Let's just update position and let next moveDown lock it, 
      // or better: use a state update that sets position and then triggers moveDown logic.
      
      return { ...prev, activePosition: currentPos };
    });
    // Immediately trigger moveDown to lock it
    moveDown();
  }, [moveDown]);

  useEffect(() => {
    if (!gameState.activePiece && !gameState.isGameOver && !gameState.isGameSuccess && gameState.startTime) {
      spawnPiece();
    }
  }, [gameState.activePiece, gameState.isGameOver, gameState.isGameSuccess, gameState.startTime, spawnPiece]);

  useEffect(() => {
    if (gameState.startTime && !gameState.isPaused && !gameState.isGameOver && !gameState.isGameSuccess) {
      timerRef.current = setInterval(() => {
        drop();
      }, 800);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState.startTime, gameState.isPaused, gameState.isGameOver, gameState.isGameSuccess, drop]);

  const startGame = useCallback(() => {
    setGameState({
      board: createEmptyBoard(),
      activePiece: null,
      activePosition: { x: 0, y: 0 },
      nextPiece: getRandomPiece(),
      score: 0,
      linesCleared: 0,
      isPaused: false,
      isGameOver: false,
      isGameSuccess: false,
      startTime: Date.now(),
      endTime: null,
    });
  }, []);

  const togglePause = useCallback(() => {
    setGameState(prev => ({ ...prev, isPaused: !prev.isPaused }));
  }, []);

  const forceGameOver = useCallback(() => {
    setGameState(prev => ({ ...prev, isGameOver: true, endTime: Date.now() }));
  }, []);

  return {
    gameState,
    moveLeft,
    moveRight,
    moveDown,
    handleRotate,
    hardDrop,
    startGame,
    togglePause,
    forceGameOver,
  };
};
