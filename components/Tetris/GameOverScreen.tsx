import React, { useEffect, useState, useRef } from 'react';
import styles from './Tetris.module.css';
import { Ranking } from './types';
import { SCRIPT_URL } from './constants';
import confetti from 'canvas-confetti';

interface GameOverScreenProps {
  name: string;
  timeSeconds: number;
  isSuccess: boolean;
  onRestart: () => void;
}

const GameOverScreen: React.FC<GameOverScreenProps> = ({ name, timeSeconds, isSuccess, onRestart }) => {
  const [rankings, setRankings] = useState<Ranking[]>([]);
  const [loading, setLoading] = useState(true);
  const hasSaved = useRef(false);

  useEffect(() => {
    if (isSuccess) {
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 1000 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);

      return () => clearInterval(interval);
    }
  }, [isSuccess]);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    const saveDataAndFetchRankings = async () => {
      if (hasSaved.current) return;
      hasSaved.current = true;

      // Only save and fetch rankings on success
      if (!isSuccess) {
        setLoading(false);
        return;
      }

      if (!SCRIPT_URL) {
        console.warn('NEXT_PUBLIC_GAS_URL is not set.');
        setLoading(false);
        return;
      }

      try {
        const formattedTime = formatTime(timeSeconds);

        // 1. Save data via Proxy
        await fetch('/api/rankings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, time: formattedTime })
        });

        // 2. Fetch rankings via Proxy
        const response = await fetch('/api/rankings?action=getRankings');
        const data = await response.json();
        
        if (Array.isArray(data)) {
          setRankings(data.slice(0, 3));
        } else {
          console.error('Expected array from rankings API, got:', data);
          setRankings([]);
        }
      } catch (error) {
        console.error('Failed to handle rankings:', error);
      } finally {
        setLoading(false);
      }
    };

    saveDataAndFetchRankings();
  }, [name, timeSeconds, isSuccess]);

  return (
    <div className={styles.card}>
      <h2 style={{ fontSize: '2rem', textAlign: 'center', color: isSuccess ? '#4ade80' : '#f87171' }}>
          {isSuccess ? 'MISSION COMPLETE!' : 'GAME OVER'}
        </h2>
        
        <div style={{ textAlign: 'center', margin: '1rem 0' }}>
          <p style={{ opacity: 0.7 }}>플레이어: <strong>{name}</strong></p>
          <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>소요 시간: {formatTime(timeSeconds)}</p>
        </div>

        {isSuccess ? (
          <div className={styles.rankingList}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', opacity: 0.8 }}>TOP 3 RANKINGS</h3>
            {loading ? (
              <p style={{ textAlign: 'center' }}>Loading rankings...</p>
            ) : (
              rankings.map((rank, index) => (
                <div key={index} className={`${styles.rankingItem} ${styles[`rank${index + 1}` as keyof typeof styles]}`}>
                  <span>{index + 1}. {rank.name}</span>
                  <span>
                    {typeof rank.time === 'string' ? rank.time : formatTime(Number(rank.time))}
                  </span>
                </div>
              ))
            )}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '12px', color: '#f87171' }}>
            실패 기록은 랭킹에 집계되지 않습니다.
          </div>
        )}

        <button className={styles.button} onClick={onRestart}>
          다시 시작
        </button>
      </div>
    );
};

export default GameOverScreen;
