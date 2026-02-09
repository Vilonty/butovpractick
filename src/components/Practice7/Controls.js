import React from 'react';
import styles from '../../css/Pages/Practice7Style.module.css';

const Controls = ({ 
  onAttack, 
  onRest, 
  energy, 
  isGameOver,
  message 
}) => {
  return (
    <div>
    <div className={styles.controls}>
      <button 
        onClick={onAttack}
        disabled={isGameOver || energy <= 0}
        className={styles.button}
      >
        Атаковать ⚔️
      </button>
      <button 
        onClick={onRest}
        disabled={isGameOver}
        className={styles.button}
      >
        Отдохнуть 😴
      </button>
    </div>
    <div>
      {energy === 0 && !isGameOver && (
        <div className={styles.message}>Нет энергии. Нужно отдохнуть</div>

      )}
      {message && (
        <div className={styles.message}>{message}</div>
      )}
    </div>
    </div>
    
  );
};

export default Controls;