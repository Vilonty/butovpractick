import styles from '../css/Pages/Practice7Style.module.css';
import { Header } from '../components/Header';
import { useState, useEffect, useRef } from 'react';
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
    health: 100
  };

  const [hero, setHero] = useState(() => {
    const savedHero = localStorage.getItem('clickHero_hero');
    return savedHero ? JSON.parse(savedHero) : initialHero;
  });

  // Массив всех врагов
  const allEnemies = [
    { id: 1, name: '🐺 Волк', baseHealth: 20, baseDamage: 1 },
    { id: 2, name: '💀 Скелет', baseHealth: 25, baseDamage: 2 },
    { id: 3, name: '👹 Гоблин', baseHealth: 30, baseDamage: 3 },
    { id: 4, name: '🐉 Дракон', baseHealth: 50, baseDamage: 4 },
    { id: 5, name: '👻 Призрак', baseHealth: 35, baseDamage: 2 },
    { id: 6, name: '🦅 Гарпия', baseHealth: 25, baseDamage: 3 },
    { id: 7, name: '🕷️ Паук', baseHealth: 15, baseDamage: 2 },
    { id: 8, name: '🧙‍♂️ Колдун', baseHealth: 40, baseDamage: 5 },
    { id: 9, name: '🦂 Скорпион', baseHealth: 30, baseDamage: 3 },
    { id: 10, name: '🧛‍♂️ Вампир', baseHealth: 40, baseDamage: 3 },
    { id: 11, name: '🐲 Виверна', baseHealth: 55, baseDamage: 5 },
    { id: 12, name: '🧟‍♂️ Тролль', baseHealth: 70, baseDamage: 4 }
  ];

  // Функция для перемешивания массива
  const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  // Создаем 4 группы по 3 врага
  const createEnemyGroups = () => {
    const shuffledEnemies = shuffleArray(allEnemies).slice(0, 12);
    const groups = [];
    for (let i = 0; i < 12; i += 3) {
      const group = shuffledEnemies.slice(i, i + 3).map(enemy => ({
        ...enemy,
        health: enemy.baseHealth,
        damage: enemy.baseDamage
      }));
      groups.push(group);
    }
    return groups.slice(0, 4);
  };

  const initialEnemyGroups = () => {
    return createEnemyGroups();
  };
  
  const [enemyGroups, setEnemyGroups] = useState(() => {
    const savedGroups = localStorage.getItem('clickHero_enemyGroups');
    if (savedGroups) {
      return JSON.parse(savedGroups);
    }
    return initialEnemyGroups();
  });
  
  const [currentGroupIndex, setCurrentGroupIndex] = useState(() => {
    const savedIndex = localStorage.getItem('clickHero_groupIndex');
    return savedIndex ? parseInt(savedIndex) : 0;
  });
  
  const [currentEnemyInGroup, setCurrentEnemyInGroup] = useState(() => {
    const savedEnemyIndex = localStorage.getItem('clickHero_enemyInGroup');
    return savedEnemyIndex ? parseInt(savedEnemyIndex) : 0;
  });
  
  const [isGameOver, setIsGameOver] = useState(false);
  const [gameMessage, setGameMessage] = useState('');
  const [shopMessage, setShopMessage] = useState('');
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const [isAutoAttack, setIsAutoAttack] = useState(false);
  const [enemyAttackMessage, setEnemyAttackMessage] = useState('');
  
  const autoAttackIntervalRef = useRef(null);

  // Получаем текущую группу врагов и текущего врага
  const currentGroup = enemyGroups[currentGroupIndex] || [];
  const currentEnemy = currentGroup[currentEnemyInGroup] || { health: 0, damage: 0, name: '' };

  const improvements = [
    { id: 1, name: 'Меч', cost: 10*hero.level, bonus: 1, icon: '🗡️' },
    { id: 2, name: 'Топор', cost: 25*hero.level, bonus: 3, icon: '🪓' },
    { id: 3, name: 'Артефакт', cost: 50*hero.level, bonus: 5, icon: '💎' }
  ];

  // Сохраняем состояние игры
  useEffect(() => {
    localStorage.setItem('clickHero_hero', JSON.stringify(hero));
    localStorage.setItem('clickHero_enemyGroups', JSON.stringify(enemyGroups));
    localStorage.setItem('clickHero_groupIndex', currentGroupIndex.toString());
    localStorage.setItem('clickHero_enemyInGroup', currentEnemyInGroup.toString());
  }, [hero, enemyGroups, currentGroupIndex, currentEnemyInGroup]);

  // Автоматическая атака врагов (каждые 3 секунды)
  useEffect(() => {
    if (isGameOver) return;

    const attackHero = () => {
      if (hero.health <= 0 || currentGroup.length === 0) return;
      
      let totalDamage = 0;
      let critCount = 0;
      const attackDetails = [];
      
      // Все враги в группе атакуют одновременно
      currentGroup.forEach((enemy) => {
        if (enemy.health > 0) {
          let enemyDamage = enemy.damage;
          let isCrit = false;
          
          // 20% шанс крита у КАЖДОГО врага отдельно
          if (Math.random() < 0.2) {
            enemyDamage *= 2;
            isCrit = true;
            critCount++;
          }
          
          totalDamage += enemyDamage;
          attackDetails.push({
            enemyName: enemy.name.split(' ')[1] || enemy.name,
            damage: enemyDamage,
            isCrit: isCrit
          });
        }
      });
      
      if (totalDamage > 0) {
        const newHealth = hero.health - totalDamage;
        setHero(prev => ({
          ...prev,
          health: newHealth
        }));
        
        // Показываем сообщение об атаке врагов
        let attackMessage = `Враги атакуют:`;
        attackDetails.forEach(detail => {
          attackMessage += ` ${detail.enemyName}(${detail.damage}${detail.isCrit ? '💥' : ''})`;
        });
        if (critCount > 0) {
          attackMessage += ` | ${critCount} крит!`;
        }
        
        setEnemyAttackMessage(attackMessage);

        // Очищаем сообщение через 2 секунды
        setTimeout(() => {
          setEnemyAttackMessage(prevMessage => {
            // Если сообщение уже изменилось (новое), не очищаем его
            if (prevMessage === attackMessage) {
              return '';
            }
            return prevMessage;
          });
        }, 2000);
        
        if (newHealth <= 0) {
          setIsGameOver(true);
          setGameMessage('Герой пал в бою 💀');
        }
      }
    };

    const interval = setInterval(attackHero, 3000);

    return () => clearInterval(interval);
  }, [hero.health, currentGroup, isGameOver]);

  // Автоматическая атака героя (каждую секунду)
  useEffect(() => {
    if (!isAutoAttack || isGameOver || hero.energy <= 0) {
      if (autoAttackIntervalRef.current) {
        clearInterval(autoAttackIntervalRef.current);
        autoAttackIntervalRef.current = null;
      }
      return;
    }

    autoAttackIntervalRef.current = setInterval(() => {
      handleAttack();
    }, 1000); // Атака каждую секунду

    return () => {
      if (autoAttackIntervalRef.current) {
        clearInterval(autoAttackIntervalRef.current);
      }
    };
  }, [isAutoAttack, isGameOver, hero.energy, currentGroup, hero.powerPerClick, currentEnemyInGroup]);

  // Проверка условий победы
  useEffect(() => {
    if (isGameOver) return;

    // Проверяем, побежден ли текущий враг
    if (currentEnemy.health <= 0) {
      // Проверяем, есть ли ещё враги в текущей группе
      if (currentEnemyInGroup < currentGroup.length - 1) {
        // Переходим к следующему врагу в группе
        setTimeout(() => {
          setCurrentEnemyInGroup(currentEnemyInGroup + 1);
          setGameMessage(`Вы победили ${currentEnemy.name}! Следующий враг в группе!`);
        }, 1000);
      } else {
        // Вся группа побеждена
        if (currentGroupIndex < enemyGroups.length - 1) {
          // Переходим к следующей группе
          setTimeout(() => {
            setCurrentGroupIndex(currentGroupIndex + 1);
            setCurrentEnemyInGroup(0);
            setHero(prev => ({ 
              ...prev, 
              level: prev.level + 1
            }));
            
            const nextGroup = enemyGroups[currentGroupIndex + 1];
            const enemyNames = nextGroup.map(e => e.name.split(' ')[1] || e.name).join(', ');
            setGameMessage(`Группа ${currentGroupIndex + 1} побеждена! Новая группа: ${enemyNames}`);
          }, 1000);
        } else {
          // Все группы побеждены
          setIsGameOver(true);
          setGameMessage('Вы победили всех врагов! 🎉 Победа!');
        }
      }
      return;
    }

    if (hero.strength >= 500) {
      setIsGameOver(true);
      setGameMessage('Вы достигли максимальной силы! 💪 Победа!');
      return;
    }
  }, [currentEnemy.health, hero.strength, isGameOver, currentEnemyInGroup, currentGroup, currentGroupIndex, enemyGroups]);

  const handleAttack = () => {
    if (isGameOver || hero.energy <= 0) return;
  
    const newEnemyHealth = currentEnemy.health - hero.powerPerClick;
    const newStrength = hero.strength + hero.powerPerClick;
    
    // Обновляем здоровье текущего врага
    const updatedGroups = [...enemyGroups];
    updatedGroups[currentGroupIndex][currentEnemyInGroup] = {
      ...currentEnemy,
      health: newEnemyHealth
    };
    setEnemyGroups(updatedGroups);
    
    setHero(prev => ({
      ...prev,
      energy: prev.energy - 1,
      strength: newStrength
    }));
  
    // Враги контратакуют (только текущая группа)
    if (newEnemyHealth > 0) {
      let totalDamage = 0;
      let critCount = 0;
      const attackDetails = [];
      
      currentGroup.forEach((enemy) => {
        if (enemy.health > 0) {
          let enemyDamage = enemy.damage;
          let isCrit = false;
          
          // 20% шанс крита у КАЖДОГО врага отдельно
          if (Math.random() < 0.2) {
            enemyDamage *= 2;
            isCrit = true;
            critCount++;
          }
          
          totalDamage += enemyDamage;
          attackDetails.push({
            enemyName: enemy.name.split(' ')[1] || enemy.name,
            damage: enemyDamage,
            isCrit: isCrit
          });
        }
      });
      
      if (totalDamage > 0) {
        const newHeroHealth = hero.health - totalDamage;
        setHero(prev => ({ 
          ...prev, 
          health: newHeroHealth 
        }));
  
        // Показываем сообщение об ответной атаке врагов
        let counterMessage = `Враги контратакуют:`;
        attackDetails.forEach(detail => {
          counterMessage += ` ${detail.enemyName}(${detail.damage}${detail.isCrit ? '💥' : ''})`;
        });
        if (critCount > 0) {
          counterMessage += ` | ${critCount} крит!`;
        }
        
        // Используем setTimeout, чтобы сообщение сохранилось минимум на 2 секунды
        setEnemyAttackMessage(counterMessage);
        
        // Очищаем сообщение через 2 секунды
        setTimeout(() => {
          setEnemyAttackMessage(prevMessage => {
            // Если сообщение уже изменилось (новое), не очищаем его
            if (prevMessage === counterMessage) {
              return '';
            }
            return prevMessage;
          });
        }, 2000);
  
        if (newHeroHealth <= 0) {
          setIsGameOver(true);
          setGameMessage('Герой пал в бою 💀');
        }
      }
    }
  };

  const handleRest = () => {
    if (isGameOver) return;

    const newHealth = Math.min(100, hero.health + 10);
    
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
    const newEnemyGroups = initialEnemyGroups();
    setHero(initialHero);
    setEnemyGroups(newEnemyGroups);
    setCurrentGroupIndex(0);
    setCurrentEnemyInGroup(0);
    setIsGameOver(false);
    setIsAutoAttack(false);
    setGameMessage('');
    setShopMessage('');
    setEnemyAttackMessage('');
    localStorage.removeItem('clickHero_hero');
    localStorage.removeItem('clickHero_enemyGroups');
    localStorage.removeItem('clickHero_groupIndex');
    localStorage.removeItem('clickHero_enemyInGroup');
  };

  const toggleTheme = () => {
    setIsDarkTheme(!isDarkTheme);
  };

  const toggleAutoAttack = () => {
    setIsAutoAttack(!isAutoAttack);
    if (!isAutoAttack) {
      setGameMessage('Автоатака включена! ⚡');
    } else {
      setGameMessage('Автоатака выключена');
    }
  };

  return (
    <div className={`${styles.wrapper} ${isDarkTheme ? styles.darkTheme : styles.lightTheme}`}>
      <Header/>
      
      <div className={styles.container}>
        <div className={styles.todoApp}>
          <div className={styles.gameHeader}>
            <h1>Click Hero</h1>
            <div className={styles.headerButtons}>
              <button onClick={toggleTheme} className={styles.themeButton}>
                {isDarkTheme ? '🌙 Тёмная' : '☀️ Светлая'} тема
              </button>
              <button 
                onClick={toggleAutoAttack} 
                className={`${styles.themeButton} ${isAutoAttack ? styles.autoAttackActive : ''}`}
              >
                {isAutoAttack ? '⏹️ Выкл. автоатаку' : '⚡ Вкл. автоатаку'}
              </button>
            </div>
          </div>
          
          <div className={styles.gameContainer}>
            <div className={styles.statsRow}>
              <HeroStats hero={hero} />
              
              {/* Отображаем всех врагов в группе справа */}
              <div className={styles.enemiesContainer}>
                <h2>Группа врагов {currentGroupIndex + 1}/4</h2>
                <div className={styles.enemiesGroup}>
                  {currentGroup.map((enemy, index) => (
                    <div 
                      key={enemy.id} 
                      className={`${styles.enemyCard} ${index === currentEnemyInGroup ? styles.activeEnemy : ''} ${enemy.health <= 0 ? styles.deadEnemy : ''}`}
                    >
                      <div className={styles.enemyHeader}>
                        <span className={styles.enemyIcon}>{enemy.name.split(' ')[0]}</span>
                        <span className={styles.enemyName}>{enemy.name.split(' ')[1] || enemy.name}</span>
                      </div>
                      <div className={styles.enemyStats}>
                        <div>❤️ Здоровье: {Math.max(0, enemy.health)}/{enemy.baseHealth}</div>
                        <div>⚔️ Урон: {enemy.damage}</div>
                        {index === currentEnemyInGroup && enemy.health > 0 && (
                          <div className={styles.targetIndicator}>🎯 Цель</div>
                        )}
                        {enemy.health <= 0 && (
                          <div className={styles.deadIndicator}>💀 Побеждён</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            {enemyAttackMessage && (
              <div className={styles.enemyAttackMessage}>
                {enemyAttackMessage}
              </div>
            )}
            
            <Controls 
              onAttack={handleAttack}
              onRest={handleRest}
              energy={hero.energy}
              isGameOver={isGameOver}
              message={gameMessage}
              isAutoAttack={isAutoAttack}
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
              <h3>📋 Изменения в игре:</h3>
              <ul>
                <li><strong>4 группы по 3 врага</strong> (всего 12 врагов в случайном порядке)</li>
                <li><strong>Все враги атакуют одновременно</strong></li>
                <li><strong>Шанс крита у каждого врага: 20%</strong> (удваивают урон)</li>
                <li><strong>Автоатака:</strong> Герой атакует каждую секунду</li>
                <li><strong>Герой атакует только одного врага</strong> из группы</li>
                <li><strong>Крит отображается:</strong> 💥 рядом с уроном</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};