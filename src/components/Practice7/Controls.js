import React from 'react';
import styles from '../../css/Pages/Practice7Style.module.css';

const Controls = ({ 
  onAttack, 
  onRest, 
  energy, 
  isGameOver,
  message,
  isAutoAttack
}) => {
  return (
    <div>
      <div className={styles.controls}>
        <button 
          onClick={onAttack}
          disabled={isGameOver || energy <= 0 || isAutoAttack}
          className={`${styles.button} ${isAutoAttack ? styles.autoAttackDisabled : ''}`}
        >
          {isAutoAttack ? '⚡ Автоатака...' : 'Атаковать ⚔️'}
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
        {isAutoAttack && (
          <div className={styles.autoAttackMessage}>Автоатака: 1 атака/сек ⚡</div>
        )}
        {message && (
          <div className={styles.message}>{message}</div>
        )}
      </div>
    </div>
  );
};

export default Controls;