import React, { useState } from 'react';
import styles from './Tetris.module.css';

interface StartScreenProps {
  onStart: (name: string) => void;
}

const StartScreen: React.FC<StartScreenProps> = ({ onStart }) => {
  const [name, setName] = useState('');

  const handleStart = () => {
    if (name.trim()) {
      onStart(name);
    } else {
      alert('사용자 이름을 입력해주세요!');
    }
  };

  return (
    <div className={styles.startLayout}>
      {/* Top Card: Login & Start */}
      <div className={styles.card}>
          <div className={styles.logoContainer}>
            <span className={`${styles.logoLetter} ${styles.letterT1}`}>T</span>
            <span className={`${styles.logoLetter} ${styles.letterE}`}>E</span>
            <span className={`${styles.logoLetter} ${styles.letterT2}`}>T</span>
            <span className={`${styles.logoLetter} ${styles.letterR}`}>R</span>
            <span className={`${styles.logoLetter} ${styles.letterI}`}>I</span>
            <span className={`${styles.logoLetter} ${styles.letterS}`}>S</span>
          </div>
          <div className={styles.inputGroup}>
            <label className={styles.label}>플레이어 이름</label>
            <input
              type="text"
              className={styles.input}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="이름을 입력하세요"
              onKeyDown={(e) => e.key === 'Enter' && handleStart()}
            />
          </div>
          <button className={styles.button} onClick={handleStart}>
            START
          </button>
        </div>

        {/* Bottom Section: Controls & Rules */}
        <div className={styles.infoGrid}>
          {/* Controls Card */}
          <div className={styles.card}>
            <h3 className={styles.controlsTitle}>게임 조작법</h3>
            <div className={styles.controlsGrid}>
              <div className={styles.controlItem}>
                <span className={styles.key}>←</span>
                <span className={styles.label}>왼쪽 이동</span>
              </div>
              <div className={styles.controlItem}>
                <span className={styles.key}>→</span>
                <span className={styles.label}>오른쪽 이동</span>
              </div>
              <div className={styles.controlItem}>
                <span className={styles.key}>↓</span>
                <span className={styles.label}>빠른 하강</span>
              </div>
              <div className={styles.controlItem}>
                <span className={styles.key}>↑</span>
                <span className={styles.label}>블록 회전</span>
              </div>
              <div className={styles.controlItem} style={{ gridColumn: 'span 2' }}>
                <span className={styles.key} style={{ width: '80px' }}>Space</span>
                <span className={styles.label}>즉시 하강 (Hard Drop)</span>
              </div>
            </div>
          </div>

          {/* Rules Card */}
          <div className={styles.card}>
            <h3 className={styles.controlsTitle}>게임 규칙 설명</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.95rem', lineHeight: 1.6, opacity: 0.8 }}>
              <p>• 가로 한 줄을 가득 채우면 줄이 사라집니다.</p>
              <p>• 사라진 줄이 <strong>총 3줄</strong>이 되면 미션 성공!</p>
              <p>• 블록이 화면 꼭대기까지 쌓이면 게임이 종료됩니다.</p>
              <p style={{ color: '#f87171', fontWeight: 600 }}>• 미션 성공 시에만 랭킹에 등록됩니다.</p>
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          과목명: AI코딩 | 학과: 경영학과 | 이름: 정성원
        </div>
      </div>
  );
};

export default StartScreen;
