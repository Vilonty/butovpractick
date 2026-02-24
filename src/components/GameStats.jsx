import React from 'react';
import styles from '../css/components/GameStats.module.css';

const GameStats = ({ coins, harvested, speedMultiplier, onSpeedChange }) => {
  return (
    <div className={styles.stats}>
      <div className={styles.statItem}>
        <span>💰 Монеты:</span>
        <span className={styles.statValue}>{coins}</span>
      </div>
      <div className={styles.statItem}>
        <span>🌽 Собрано урожая:</span>
        <span className={styles.statValue}>{harvested}</span>
      </div>
      <div className={styles.statItem}>
        <span>⚡ Скорость времени:</span>
        <select 
          value={speedMultiplier} 
          onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
          className={styles.speedSelect}
        >
          <option value={0.5}>0.5x (медленно)</option>
          <option value={1}>1x (нормально)</option>
          <option value={2}>2x (быстро)</option>
        </select>
      </div>
    </div>
  );
};

export default GameStats;