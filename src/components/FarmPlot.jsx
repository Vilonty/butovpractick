import React from 'react';
import styles from '../css/components/FarmPlot.module.css';

const PlantStatus = {
  EMPTY: 'empty',
  PLANTED: 'planted',
  GROWING: 'growing',
  READY: 'ready'
};

const FarmPlot = ({ plot, onPlotClick, speedMultiplier }) => {
  const getPlotContent = () => {
    if (plot.type === 'locked') {
      return <div className={styles.locked}>🔒 Купить (100💰)</div>;
    }

    switch (plot.plantStatus) {
      case PlantStatus.EMPTY:
        return <div className={styles.empty}>🌱 Посадить</div>;
      case PlantStatus.PLANTED:
        return <div className={styles.planted}>🌰 Посажено</div>;
      case PlantStatus.GROWING:
        return <div className={styles.growing}>🌿 Растёт</div>;
      case PlantStatus.READY:
        return <div className={styles.ready}>🌽 Готово!</div>;
      default:
        return null;
    }
  };

  return (
    <div 
      className={`${styles.plot} ${styles[plot.type]}`}
      onClick={() => onPlotClick(plot.id)}
    >
      {getPlotContent()}
    </div>
  );
};

export default FarmPlot;