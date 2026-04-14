/* eslint-disable react-hooks/exhaustive-deps */
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import styles from './Tetris.module.css';
import { useTetris } from './useTetris';
import { TARGET_LINES } from './constants';
import StartScreen from './StartScreen';
import GameOverScreen from './GameOverScreen';

const Tetris: React.FC = () => {
  const [appState, setAppState] = useState<'START' | 'PLAYING' | 'RESULT'>('START');
  const [userName, setUserName] = useState('');
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isDarkMode, setIsDarkMode] = useState(true);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const {
    gameState,
    moveLeft,
    moveRight,
    handleRotate,
    moveDown,
    hardDrop,
    startGame,
    togglePause,
    forceGameOver,
  } = useTetris();

  // Handle Game Start
  const handleGameStart = (name: string) => {
    setUserName(name);
    setAppState('PLAYING');
    setElapsedTime(0);
    startGame();
  };

  // Timer logic for display
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (appState === 'PLAYING' && !gameState.isPaused && !gameState.isGameOver && !gameState.isGameSuccess) {
      interval = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [appState, gameState.isPaused, gameState.isGameOver, gameState.isGameSuccess]);

  // Handle game end conditions
  useEffect(() => {
    if (gameState.isGameOver || gameState.isGameSuccess) {
      setAppState('RESULT');
    }
  }, [gameState.isGameOver, gameState.isGameSuccess]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (appState !== 'PLAYING' || gameState.isPaused) return;

      switch (e.key) {
        case 'ArrowLeft':
          moveLeft();
          break;
        case 'ArrowRight':
          moveRight();
          break;
        case 'ArrowDown':
          moveDown();
          break;
        case 'ArrowUp':
          handleRotate();
          break;
        case ' ':
          e.preventDefault();
          hardDrop();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [appState, gameState.isPaused, moveLeft, moveRight, moveDown, handleRotate]);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Main Render
  return (
    <div className={`${styles.container} ${!isDarkMode ? styles.lightTheme : ''}`}>
      {/* Theme Toggle Button */}
      <button 
        className={styles.themeToggle} 
        onClick={toggleTheme}
        aria-label="Toggle Theme"
      >
        {isDarkMode ? '☀️' : '🌙'}
      </button>

      {appState === 'START' && (
        <StartScreen onStart={handleGameStart} />
      )}

      {appState === 'RESULT' && (
        <GameOverScreen
          name={userName}
          timeSeconds={elapsedTime}
          isSuccess={gameState.isGameSuccess}
          onRestart={() => setAppState('START')}
        />
      )}

      {appState === 'PLAYING' && (
        <div className={styles.gameLayout}>
          <div className={styles.mainGameGroup}>
            {/* HUD */}
            <div className={styles.hud}>
              <div className={styles.hudItem}>
                <span className={styles.hudLabel}>TIME</span>
                <span className={styles.hudValue}>{formatTime(elapsedTime)}</span>
              </div>
              <div className={styles.hudItem}>
                <span className={styles.hudLabel}>LINES</span>
                <span className={styles.hudValue}>{gameState.linesCleared} / {TARGET_LINES}</span>
              </div>
              <div className={styles.hudItem}>
                <span className={styles.hudLabel}>PLAYER</span>
                <span className={styles.hudValue}>{userName}</span>
              </div>
            </div>

            <div className={styles.boardContainer}>
              {/* Board */}
              <div style={{ position: 'relative' }}>
                <div className={styles.board}>
                  {gameState.board.map((row, y) =>
                    row.map((cell, x) => {
                      let color = cell;
                      
                      // Overlay active piece
                      if (gameState.activePiece) {
                        const pieceY = y - gameState.activePosition.y;
                        const pieceX = x - gameState.activePosition.x;
                        if (
                          pieceY >= 0 && pieceY < gameState.activePiece.shape.length &&
                          pieceX >= 0 && pieceX < gameState.activePiece.shape[0].length &&
                          gameState.activePiece.shape[pieceY][pieceX]
                        ) {
                          color = gameState.activePiece.color;
                        }
                      }

                      return (
                        <div
                          key={`${y}-${x}`}
                          className={styles.cell}
                          style={{ backgroundColor: color || 'transparent' }}
                        />
                      );
                    })
                  )}
                </div>
                {gameState.isPaused && (
                  <div className={styles.pauseOverlay}>PAUSED</div>
                )}
              </div>

              {/* Sidebar Next Piece & Controls Guide */}
              <div className={`${styles.controlsSection} ${styles.sidebar}`}>
                {/* Next Piece Preview */}
                <div className={styles.nextPieceContainer}>
                  <h3 className={styles.controlsTitle}>NEXT</h3>
                  <div className={styles.nextPiecePreview}>
                    {gameState.nextPiece?.shape.map((row, y) => (
                      <div key={y} style={{ display: 'flex' }}>
                        {row.map((cell, x) => (
                          <div
                            key={x}
                            style={{
                              width: '20px',
                              height: '20px',
                              backgroundColor: cell ? gameState.nextPiece?.color : 'transparent',
                              margin: '1px',
                              borderRadius: '2px',
                              boxShadow: cell ? 'inset 0 0 5px rgba(0,0,0,0.2)' : 'none'
                            }}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ height: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', margin: '0.5rem 0' }} />

                <h3 className={styles.controlsTitle}>게임 조작법</h3>
                <div className={styles.controlsGridVertical}>
                  <div className={styles.controlItem}>
                    <span className={styles.key}>←</span>
                    <span className={styles.label}>왼쪽 이동</span>
                  </div>
                  <div className={styles.controlItem}>
                    <span className={styles.key}>→</span>
                    <span className={styles.label}>오른쪽 이동</span>
                  </div>
                  <div className={styles.controlItem}>
                    <span className={styles.key}>↑</span>
                    <span className={styles.label}>블록 회전</span>
                  </div>
                  <div className={styles.controlItem}>
                    <span className={styles.key}>↓</span>
                    <span className={styles.label}>빠른 하강</span>
                  </div>
                  <div className={styles.controlItem}>
                    <span className={styles.key} style={{ width: '60px', fontSize: '0.8rem' }}>Space</span>
                    <span className={styles.label}>즉시 하강</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Controls Buttons */}
            <div className={styles.controls}>
              <button className={styles.secondaryButton} onClick={togglePause} style={{ flex: 1 }}>
                {gameState.isPaused ? '재개' : '일시정지'}
              </button>
              <button className={styles.secondaryButton} onClick={() => setAppState('START')} style={{ flex: 1 }}>
                다시 시작
              </button>
              <button className={styles.secondaryButton} onClick={forceGameOver} style={{ flex: 1, backgroundColor: '#7f1d1d', color: '#ffffff' }}>
                게임 종료
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tetris;
