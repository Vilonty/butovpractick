import React from 'react';
import styles from '../css/components/Pasture.module.css';

const Pasture = ({ pasture, onBuy, onUpgrade, canAfford }) => {
  const getNextRent = () => {
    if (pasture.level < pasture.maxLevel) {
      return pasture.rentByLevel[pasture.level + 1];
    }
    return null;
  };

  const getNextUpgradeCost = () => {
    if (pasture.level < pasture.maxLevel) {
      return pasture.upgradeCosts[pasture.level];
    }
    return null;
  };

  return (
    <div className={styles.pasture}>
      <h3>{pasture.name}</h3>
      {!pasture.isBought ? (
        <div className={styles.notBought}>
          <p>Цена покупки: {pasture.purchasePrice}💰</p>
          <p>Базовая рента: {pasture.rentByLevel[1]}/час</p>
          <button 
            onClick={() => onBuy(pasture.id)}
            disabled={!canAfford(pasture.purchasePrice)}
            className={styles.buyButton}
          >
            Купить
          </button>
        </div>
      ) : (
        <div className={styles.bought}>
          <p>Уровень: {pasture.level}/{pasture.maxLevel}</p>
          <p>Текущая рента: {pasture.currentRent}/час</p>
          {pasture.level < pasture.maxLevel && (
            <>
              <p>След. уровень: +{getNextRent()}/час</p>
              <p>Стоимость апгрейда: {getNextUpgradeCost()}💰</p>
              <button 
                onClick={() => onUpgrade(pasture.id)}
                disabled={!canAfford(getNextUpgradeCost())}
                className={styles.upgradeButton}
              >
                Улучшить
              </button>
            </>
          )}
          {pasture.level === pasture.maxLevel && (
            <p className={styles.maxLevel}>Максимальный уровень достигнут!</p>
          )}
        </div>
      )}
    </div>
  );
};

export default Pasture;