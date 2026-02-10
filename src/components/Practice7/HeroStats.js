import React from 'react';
import styles from '../../css/Pages/Practice7Style.module.css';

const HeroStats = ({ hero }) => {
  return (
    <div className={styles.heroStats}>
      <h2>Герой</h2>
      <div>🏆 Уровень: {hero.level}</div>
      <div>❤️ Здоровье: {hero.health}/100</div>
      <div>⚡ Энергия: {hero.energy}/10</div>
      <div>💪 Сила: {hero.strength}</div>
      <div>⚔️ Урон за атаку: {hero.powerPerClick}</div>
    </div>
  );
};

export default HeroStats;