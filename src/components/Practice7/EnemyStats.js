import React from 'react';
import styles from '../../css/Pages/Practice7Style.module.css';

const EnemyStats = ({ enemy, currentGroup, currentEnemyInGroup }) => {
  return (
    <div className={styles.enemyStats}>
      <h2>{enemy.name}</h2>
      <div>❤️ Здоровье врага: {enemy.health}</div>
      <div>⚔️ Урон врага: {enemy.damage}</div>
      <div className={styles.groupInfo}>
        <small>В группе: {currentGroup.length} врагов</small>
      </div>
    </div>
  );
};

export default EnemyStats;