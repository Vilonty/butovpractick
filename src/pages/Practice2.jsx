import styles from '../css/Pages/Practice2Style.module.css';
import { useState, useEffect, useRef, useCallback } from 'react';
import FarmPlot from '../components/FarmPlot';
import Pasture from '../components/Pasture';
import GameStats from '../components/GameStats';

const BASE_GROWTH_TIME = 10000;
const PLOT_PRICE = 100;
const HARVEST_REWARD = 25;
const GAME_HOUR = 20000;
const STARTING_COINS = 100;

const PlantStatus = {
  EMPTY: 'empty',
  PLANTED: 'planted',
  GROWING: 'growing',
  READY: 'ready'
};

const PlotType = {
  LOCKED: 'locked',
  FIELD: 'field'
};

const createInitialFarm = () => {
  const farm = [];
  for (let i = 0; i < 16; i++) {
    farm.push({
      id: `plot-${i}`,
      type: i < 4 ? PlotType.FIELD : PlotType.LOCKED,
      plantStatus: PlantStatus.EMPTY,
      lastStatusChangeAt: null
    });
  }
  return farm;
};

const PASTURES_DATA = {
  'pasture-1': {
    id: 'pasture-1',
    name: 'Луговина',
    purchasePrice: 250,
    maxLevel: 5,
    level: 1,
    isBought: false,
    currentRent: 20,
    rentByLevel: {
      1: 20,
      2: 28,
      3: 38,
      4: 50,
      5: 65
    },
    upgradeCosts: {
      1: 180,
      2: 260,
      3: 380,
      4: 550
    }
  },
  'pasture-2': {
    id: 'pasture-2',
    name: 'Зелёный склон',
    purchasePrice: 600,
    maxLevel: 6,
    level: 1,
    isBought: false,
    currentRent: 55,
    rentByLevel: {
      1: 55,
      2: 72,
      3: 95,
      4: 125,
      5: 160,
      6: 200
    },
    upgradeCosts: {
      1: 420,
      2: 620,
      3: 900,
      4: 1300,
      5: 1900
    }
  },
  'pasture-3': {
    id: 'pasture-3',
    name: 'Речная пойма',
    purchasePrice: 1400,
    maxLevel: 7,
    level: 1,
    isBought: false,
    currentRent: 140,
    rentByLevel: {
      1: 140,
      2: 180,
      3: 235,
      4: 300,
      5: 380,
      6: 470,
      7: 580
    },
    upgradeCosts: {
      1: 950,
      2: 1400,
      3: 2100,
      4: 3100,
      5: 4700,
      6: 7000
    }
  },
  'pasture-4': {
    id: 'pasture-4',
    name: 'Горное плато',
    purchasePrice: 3200,
    maxLevel: 8,
    level: 1,
    isBought: false,
    currentRent: 320,
    rentByLevel: {
      1: 320,
      2: 410,
      3: 520,
      4: 660,
      5: 830,
      6: 1030,
      7: 1270,
      8: 1560
    },
    upgradeCosts: {
      1: 2200,
      2: 3200,
      3: 4800,
      4: 7200,
      5: 10800,
      6: 16200,
      7: 24000
    }
  }
};

export const Practice2 = (props) => {
  const [farm, setFarm] = useState(createInitialFarm());
  const [player, setPlayer] = useState({
    coins: STARTING_COINS,
    harvested: 0
  });
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [pastures, setPastures] = useState(PASTURES_DATA);
  const [lastRentTickAt, setLastRentTickAt] = useState(Date.now());
  const [isTabActive, setIsTabActive] = useState(true);
  
  const timersRef = useRef({});
  const rentIntervalRef = useRef(null);

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsTabActive(!document.hidden);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const canAfford = useCallback((price) => {
    return player.coins >= price;
  }, [player.coins]);

  const handlePlotClick = (plotId) => {
    if (!isTabActive) return;
  
    const plot = farm.find(p => p.id === plotId);
    if (!plot) return;
  
    if (plot.type === PlotType.LOCKED) {
      if (player.coins >= PLOT_PRICE) {
        setFarm(prevFarm => 
          prevFarm.map(p => 
            p.id === plotId 
              ? { ...p, type: PlotType.FIELD, plantStatus: PlantStatus.EMPTY }
              : p
          )
        );
        setPlayer(prev => ({
          ...prev,
          coins: prev.coins - PLOT_PRICE
        }));
      }
      return;
    }
  
    if (plot.plantStatus === PlantStatus.EMPTY) {
      setFarm(prevFarm =>
        prevFarm.map(p =>
          p.id === plotId
            ? { ...p, plantStatus: PlantStatus.PLANTED, lastStatusChangeAt: Date.now() }
            : p
        )
      );
    }
  
    if (plot.plantStatus === PlantStatus.READY) {
      setFarm(prevFarm =>
        prevFarm.map(p =>
          p.id === plotId
            ? { ...p, plantStatus: PlantStatus.EMPTY, lastStatusChangeAt: null }
            : p
        )
      );
      setPlayer(prev => ({
        coins: prev.coins + HARVEST_REWARD,
        harvested: prev.harvested + 1
      }));
    }
  };

  const handleBuyPasture = (pastureId) => {
    const pasture = pastures[pastureId];
    if (!pasture || pasture.isBought || !canAfford(pasture.purchasePrice)) return;

    setPlayer(prev => ({
      ...prev,
      coins: prev.coins - pasture.purchasePrice
    }));

    setPastures(prev => ({
      ...prev,
      [pastureId]: {
        ...prev[pastureId],
        isBought: true,
        currentRent: prev[pastureId].rentByLevel[1]
      }
    }));
  };

  const handleUpgradePasture = (pastureId) => {
    const pasture = pastures[pastureId];
    if (!pasture.isBought || pasture.level >= pasture.maxLevel) return;

    const upgradeCost = pasture.upgradeCosts[pasture.level];
    if (!canAfford(upgradeCost)) return;

    const newLevel = pasture.level + 1;
    const newRent = pasture.rentByLevel[newLevel];

    setPlayer(prev => ({
      ...prev,
      coins: prev.coins - upgradeCost
    }));

    setPastures(prev => ({
      ...prev,
      [pastureId]: {
        ...prev[pastureId],
        level: newLevel,
        currentRent: newRent
      }
    }));
  };

  useEffect(() => {
    Object.values(timersRef.current).forEach(clearTimeout);
    timersRef.current = {};

    if (!isTabActive) return;

    farm.forEach(plot => {
      if (plot.type !== PlotType.FIELD) return;
      
      if (plot.plantStatus === PlantStatus.PLANTED) {
        const timeInPlanted = Date.now() - (plot.lastStatusChangeAt || Date.now());
        const growingDelay = BASE_GROWTH_TIME / speedMultiplier * 0.3;
        
        if (timeInPlanted < growingDelay) {
          const remainingTime = growingDelay - timeInPlanted;
          const timerId = setTimeout(() => {
            setFarm(prevFarm => {
              const index = prevFarm.findIndex(p => p.id === plot.id);
              if (index === -1) return prevFarm;
              
              const currentPlot = prevFarm[index];
              if (currentPlot.plantStatus !== PlantStatus.PLANTED) return prevFarm;
              
              const newFarm = [...prevFarm];
              newFarm[index] = {
                ...newFarm[index],
                plantStatus: PlantStatus.GROWING,
                lastStatusChangeAt: Date.now()
              };
              return newFarm;
            });
          }, remainingTime);
          
          timersRef.current[`${plot.id}-growing`] = timerId;
        } else {
          setFarm(prevFarm => {
            const index = prevFarm.findIndex(p => p.id === plot.id);
            if (index === -1) return prevFarm;
            
            const currentPlot = prevFarm[index];
            if (currentPlot.plantStatus !== PlantStatus.PLANTED) return prevFarm;
            
            const newFarm = [...prevFarm];
            newFarm[index] = {
              ...newFarm[index],
              plantStatus: PlantStatus.GROWING,
              lastStatusChangeAt: Date.now()
            };
            return newFarm;
          });
        }
      }
      
      if (plot.plantStatus === PlantStatus.GROWING) {
        const timeInGrowing = Date.now() - (plot.lastStatusChangeAt || Date.now());
        const readyDelay = BASE_GROWTH_TIME / speedMultiplier * 0.7;
        
        if (timeInGrowing < readyDelay) {
          const remainingTime = readyDelay - timeInGrowing;
          const timerId = setTimeout(() => {
            setFarm(prevFarm => {
              const index = prevFarm.findIndex(p => p.id === plot.id);
              if (index === -1) return prevFarm;
              
              const currentPlot = prevFarm[index];
              if (currentPlot.plantStatus !== PlantStatus.GROWING) return prevFarm;
              
              const newFarm = [...prevFarm];
              newFarm[index] = {
                ...newFarm[index],
                plantStatus: PlantStatus.READY,
                lastStatusChangeAt: Date.now()
              };
              return newFarm;
            });
          }, remainingTime);
          
          timersRef.current[`${plot.id}-ready`] = timerId;
        } else {
          setFarm(prevFarm => {
            const index = prevFarm.findIndex(p => p.id === plot.id);
            if (index === -1) return prevFarm;
            
            const currentPlot = prevFarm[index];
            if (currentPlot.plantStatus !== PlantStatus.GROWING) return prevFarm;
            
            const newFarm = [...prevFarm];
            newFarm[index] = {
              ...newFarm[index],
              plantStatus: PlantStatus.READY,
              lastStatusChangeAt: Date.now()
            };
            return newFarm;
          });
        }
      }
    });

    return () => {
      Object.values(timersRef.current).forEach(clearTimeout);
    };
  }, [farm, speedMultiplier, isTabActive]);

  useEffect(() => {
    if (!isTabActive) {
      if (rentIntervalRef.current) {
        clearInterval(rentIntervalRef.current);
        rentIntervalRef.current = null;
      }
      return;
    }

    const calculateTotalRent = () => {
      return Object.values(pastures).reduce((total, pasture) => {
        if (pasture.isBought) {
          return total + pasture.currentRent;
        }
        return total;
      }, 0);
    };

    const tickRent = () => {
      const totalRent = calculateTotalRent();
      if (totalRent > 0) {
        setPlayer(prev => ({
          ...prev,
          coins: prev.coins + totalRent
        }));
      }
      setLastRentTickAt(Date.now());
    };

    rentIntervalRef.current = setInterval(tickRent, GAME_HOUR / speedMultiplier);

    return () => {
      if (rentIntervalRef.current) {
        clearInterval(rentIntervalRef.current);
      }
    };
  }, [pastures, speedMultiplier, isTabActive]);

  const saveGame = () => {
    const gameState = {
      farm,
      player,
      speedMultiplier,
      pastures,
      lastSavedAt: Date.now()
    };
    localStorage.setItem('happyFarmerSave', JSON.stringify(gameState));
    alert('Игра сохранена!');
  };

  const loadGame = () => {
    const saved = localStorage.getItem('happyFarmerSave');
    if (saved) {
      const gameState = JSON.parse(saved);
      setFarm(gameState.farm);
      setPlayer(gameState.player);
      setSpeedMultiplier(gameState.speedMultiplier);
      setPastures(gameState.pastures);
      alert('Игра загружена!');
    } else {
      alert('Сохранений не найдено');
    }
  };

  const resetGame = () => {
    setFarm(createInitialFarm());
    setPlayer({ coins: STARTING_COINS, harvested: 0 });
    setSpeedMultiplier(1);
    setPastures(PASTURES_DATA);
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>🌾 Весёлый фермер</h1>
      
      <GameStats 
        coins={player.coins}
        harvested={player.harvested}
        speedMultiplier={speedMultiplier}
        onSpeedChange={setSpeedMultiplier}
      />

      <div className={styles.mainContent}>
        <section className={styles.farmSection}>
          <h2 className={styles.sectionTitle}>Моя ферма</h2>
          <div className={styles.farmGrid}>
            {farm.map(plot => (
              <FarmPlot 
                key={plot.id}
                plot={plot}
                onPlotClick={handlePlotClick}
                speedMultiplier={speedMultiplier}
              />
            ))}
          </div>
        </section>

        <section className={styles.pasturesSection}>
          <h2 className={styles.sectionTitle}>Пастбища</h2>
          <div className={styles.pasturesGrid}>
            {Object.values(pastures).map(pasture => (
              <Pasture
                key={pasture.id}
                pasture={pasture}
                onBuy={handleBuyPasture}
                onUpgrade={handleUpgradePasture}
                canAfford={canAfford}
              />
            ))}
          </div>
        </section>

        <div className={styles.controls}>
          <button onClick={resetGame} className={styles.resetButton}>
            Сбросить игру
          </button>
          <button onClick={saveGame} className={styles.saveButton}>
            Сохранить
          </button>
          <button onClick={loadGame} className={styles.loadButton}>
            Загрузить
          </button>
        </div>
      </div>
    </div>
  );
};