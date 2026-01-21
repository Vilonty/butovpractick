import React from 'react';
import styles from '../../css/Pages/Practice7Style.module.css';

const EnemyStats = ({ enemy, currentEnemyIndex }) => {
  const enemyNames = ['🐺 Волк', '💀 Скелет', '👹 Гоблин', '🐉 Дракон'];
  
  return (
    <div className={styles.enemyStats}>
      <h2>{enemyNames[currentEnemyIndex]}</h2>
      <div>❤️ Здоровье врага: {enemy.health}</div>
      <div>⚔️ Урон врага: {enemy.damage}</div>
    </div>
  );
};

export default EnemyStats;