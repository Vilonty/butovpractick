import styles from '../css/Pages/Practice7Style.module.css';
import { Header } from '../components/Header';
import { useState, useEffect } from 'react';
import HeroStats from '../components/Practice7/HeroStats';
import EnemyStats from '../components/Practice7/EnemyStats';
import Controls from '../components/Practice7/Controls';
import Shop from '../components/Practice7/Shop';

export const Practice7 = (props) => {
  const initialHero = {
    level: 1,
    strength: 0,
    energy: 10,
    powerPerClick: 1,
    health: 30
  };

  

  

  const [hero, setHero] = useState(() => {
    const savedHero = localStorage.getItem('clickHero_hero');
    return savedHero ? JSON.parse(savedHero) : initialHero;
  });

  const initialEnemies = [
    { health: 20, damage: 1 },  
    { health: 25, damage: 2 }, 
    { health: 30, damage: 3 }, 
    { health: 50, damage: 4 }  
  ];
  
  const [enemies, setEnemies] = useState(() => {
    const savedEnemies = localStorage.getItem('clickHero_enemies');
    return savedEnemies ? JSON.parse(savedEnemies) : initialEnemies;
  });
  
  const [currentEnemyIndex, setCurrentEnemyIndex] = useState(() => {
    const savedIndex = localStorage.getItem('clickHero_enemyIndex');
    return savedIndex ? parseInt(savedIndex) : 0;
  });
  
  const [isGameOver, setIsGameOver] = useState(false);
  const [gameMessage, setGameMessage] = useState('');
  const [shopMessage, setShopMessage] = useState('');
  const [isDarkTheme, setIsDarkTheme] = useState(false);

  let currentEnemy = enemies[currentEnemyIndex];
  const enemyNames = ['🐺 Волк', '💀 Скелет', '👹 Гоблин', '🐉 Дракон'];

  const improvements = [
    { id: 1, name: 'Меч', cost: 10*hero.level, bonus: 1, icon: '🗡️' },
    { id: 2, name: 'Топор', cost: 25*hero.level, bonus: 3, icon: '🪓' },
    { id: 3, name: 'Артефакт', cost: 50*hero.level, bonus: 5, icon: '💎' }
  ];

  useEffect(() => {
    localStorage.setItem('clickHero_hero', JSON.stringify(hero));
    localStorage.setItem('clickHero_enemies', JSON.stringify(enemies));
    localStorage.setItem('clickHero_enemyIndex', currentEnemyIndex.toString());
  }, [hero, enemies, currentEnemyIndex]);

  useEffect(() => {
    if (isGameOver) return;

    const interval = setInterval(() => {
       
      if (hero.energy > 0 && currentEnemy.health > 0) {
        let newHeroHealth;
        if (Math.random() < 0.1) { 
          newHeroHealth = hero.health - (currentEnemy.damage + 2);
          console.log('крит');
        }
        else{
          newHeroHealth = hero.health - currentEnemy.damage;
          console.log('не крит');
        
        };
        
        
        setHero(prev => ({
          ...prev,
          health: newHeroHealth
        }));

        if (newHeroHealth <= 0) {
          setIsGameOver(true);
          setGameMessage('Герой пал в бою 💀');
          clearInterval(interval);
        }
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [hero.energy, currentEnemy.health, isGameOver, hero.health, currentEnemy.damage]);

  useEffect(() => {
    if (isGameOver) return;

    if (currentEnemy.health <= 0) {
      if (currentEnemyIndex < enemies.length - 1) {
        setTimeout(() => {
          setCurrentEnemyIndex(currentEnemyIndex + 1);
          hero.level += 1;
          setGameMessage(`Вы победили ${enemyNames[currentEnemyIndex]}! Появляется ${enemyNames[currentEnemyIndex + 1]}!`);
          
        }, 1000);
      } else {
        setIsGameOver(true);
        setGameMessage('Вы победили всех врагов! 🎉 Победа!');
      }
      return;
    }

    if (hero.strength >= 100) {
      setIsGameOver(true);
      setGameMessage('Вы достигли максимальной силы! 💪 Победа!');
      return;
    }
  }, [currentEnemy.health, hero.strength, isGameOver, currentEnemyIndex, enemies.length]);

  const handleAttack = () => {
    if (isGameOver || hero.energy <= 0) return;

    const newEnemyHealth = currentEnemy.health - hero.powerPerClick;
    const newStrength = hero.strength + hero.powerPerClick;
    
    const updatedEnemies = [...enemies];
    updatedEnemies[currentEnemyIndex] = {
      ...currentEnemy,
      health: newEnemyHealth
    };
    setEnemies(updatedEnemies);
    
    setHero(prev => ({
      ...prev,
      energy: prev.energy - 1,
      strength: newStrength
    }));

    if (newEnemyHealth > 0) {
      
      let newHeroHealth;
      if (Math.random() < 0.1) { 
        newHeroHealth = hero.health - (currentEnemy.damage + 2);
      }
      else{
        newHeroHealth = hero.health - currentEnemy.damage;
      };
  
      
      setHero(prev => ({ ...prev, health: newHeroHealth }));

      if (newHeroHealth <= 0) {
        setIsGameOver(true);
        setGameMessage('Герой пал в бою 💀');
      }
    }
  };

  const handleRest = () => {
    if (isGameOver) return;

    const newHealth = Math.min(30, hero.health + 5);
    
    setHero(prev => ({
      ...prev,
      energy: 10,
      health: newHealth
    }));
    
    if (newHealth === 30) {
      setGameMessage('Герой отдохнул! Энергия восстановлена, здоровье полное! 😴');
    } else {
      setGameMessage(`Герой отдохнул! Энергия восстановлена, здоровье +5 HP! 😴`);
    }
  };

  const handleBuy = (improvement) => {
    if (hero.strength >= improvement.cost) {
      setHero(prev => ({
        ...prev,
        strength: prev.strength - improvement.cost,
        powerPerClick: prev.powerPerClick + improvement.bonus
      }));
      setShopMessage(`Улучшение "${improvement.name}" куплено! Урон увеличен до ${hero.powerPerClick + improvement.bonus}`);
      
      setTimeout(() => {
        setShopMessage('');
      }, 2000);
    } else {
      setShopMessage('Недостаточно силы для покупки');
      
      setTimeout(() => {
        setShopMessage('');
      }, 2000);
    }
  };

  const handleRestart = () => {
    setHero(initialHero);
    setEnemies(initialEnemies);
    setCurrentEnemyIndex(0);
    setIsGameOver(false);
    setGameMessage('');
    setShopMessage('');
    localStorage.removeItem('clickHero_hero');
    localStorage.removeItem('clickHero_enemies');
    localStorage.removeItem('clickHero_enemyIndex');
  };

  const toggleTheme = () => {
    setIsDarkTheme(!isDarkTheme);
  };

  return (
    <div className={`${styles.wrapper} ${isDarkTheme ? styles.darkTheme : styles.lightTheme}`}>
      <Header/>
      
      <div className={styles.container}>
        <div className={styles.todoApp}>
          <div className={styles.gameHeader}>
            <h1>Click Hero</h1>
            <button onClick={toggleTheme} className={styles.themeButton}>
              {isDarkTheme ? '🌙 Тёмная' : '☀️ Светлая'} тема
            </button>
          </div>
          
          <div className={styles.gameContainer}>
            <div className={styles.statsRow}>
              <HeroStats hero={hero} />
              <EnemyStats 
                enemy={currentEnemy} 
                currentEnemyIndex={currentEnemyIndex} 
              />
            </div>
            
            <div className={styles.enemyInfo}>
              <p>Враг {currentEnemyIndex + 1} из {enemies.length}: {enemyNames[currentEnemyIndex]}</p>
            </div>
            
            <Controls 
              onAttack={handleAttack}
              onRest={handleRest}
              energy={hero.energy}
              isGameOver={isGameOver}
              message={gameMessage}
            />
            
            {isGameOver && (
              <div className={styles.gameOver}>
                <h2>Игра окончена!</h2>
                <p>{gameMessage}</p>
                <button onClick={handleRestart} className={styles.restartButton}>
                  Начать заново 🔄
                </button>
              </div>
            )}
            
            <Shop 
              improvements={improvements}
              onBuy={handleBuy}
              strength={hero.strength}
              message={shopMessage}
            />
            
            <div className={styles.rules}>
              <h3>📋 Враги:</h3>
              <ol>
                <li><strong>🐺 Волк</strong> - 20 HP, 1 урон</li>
                <li><strong>💀 Скелет</strong> - 25 HP, 2 урона</li>
                <li><strong>👹 Гоблин</strong> - 30 HP, 3 урона</li>
                <li><strong>🐉 Дракон</strong> - 50 HP, 4 урона</li>
              </ol>
              
              <h3>🎮 Механики:</h3>
              <ul>
                <li><strong>Атака:</strong> Тратит 1 энергию, враг бьёт в ответ</li>
                <li><strong>Отдых:</strong> Восстанавливает всю энергию и 5 HP</li>
                <li><strong>Улучшения:</strong> Покупайте за накопленную силу</li>
                <li><strong>Победа:</strong> Победить всех 4 врагов ИЛИ набрать 100 силы</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
