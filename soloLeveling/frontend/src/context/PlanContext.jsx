import { createContext, useContext, useState } from 'react';

const PlanContext = createContext(null);

export function PlanProvider({ children }) {
  const [currentWeek, setCurrentWeek] = useState(1);
  const [currentDay, setCurrentDay] = useState(1);
  const [levelUpData, setLevelUpData] = useState(null); // triggers LevelUpModal

  return (
    <PlanContext.Provider value={{ currentWeek, setCurrentWeek, currentDay, setCurrentDay, levelUpData, setLevelUpData }}>
      {children}
    </PlanContext.Provider>
  );
}

export const usePlan = () => useContext(PlanContext);
