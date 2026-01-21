import React from 'react';
import styles from '../../css/Pages/Practice7Style.module.css';

const Shop = ({ improvements, onBuy, strength, message }) => {
  return (
    <div className={styles.shop}>
      <h3>🛒 Магазин улучшений</h3>
      {improvements.map(improvement => (
        <div key={improvement.id} className={styles.improvement}>
          <span>{improvement.icon} {improvement.name}</span>
          <span>Стоимость: {improvement.cost}</span>
          <span>Бонус: +{improvement.bonus} к атаке</span>
          <button 
            onClick={() => onBuy(improvement)}
            disabled={strength < improvement.cost}
            className={styles.buyButton}
          >
            Купить
          </button>
        </div>
      ))}
      {message && (
        <div className={styles.shopMessage}>{message}</div>
      )}
    </div>
  );
};

export default Shop;