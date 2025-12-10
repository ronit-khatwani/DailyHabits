import React, {createContext, useContext, useState, ReactNode} from 'react';

export interface DayRecord {
  date: string; // YYYY-MM-DD format
  completed: boolean;
}

export interface Habit {
  id: string;
  name: string;
  completedToday: boolean;
  history: DayRecord[]; // Array of day records
  createdAt: string; // ISO date string
  color: string;
  icon: string;
}

interface HabitContextType {
  habits: Habit[];
  addHabit: (name: string) => void;
  toggleHabit: (id: string) => void;
  getHabitById: (id: string) => Habit | undefined;
  deleteHabit: (id: string) => void;
}

const HabitContext = createContext<HabitContextType | undefined>(undefined);

// Helper to get today's date string
const getTodayString = (): string => {
  return new Date().toISOString().split('T')[0];
};

// Helper to get date string for N days ago
const getDateString = (daysAgo: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split('T')[0];
};

// Generate history for existing habits (for demo purposes)
const generateDemoHistory = (daysExisted: number): DayRecord[] => {
  const history: DayRecord[] = [];
  const maxDays = Math.min(daysExisted, 7);
  
  for (let i = 0; i < maxDays; i++) {
    history.push({
      date: getDateString(i),
      completed: i === 0 ? false : Math.random() > 0.4, // Today starts as false
    });
  }
  
  return history;
};

// Preset colors and icons for variety
const habitColors = ['#6366F1', '#EC4899', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444', '#14B8A6'];
const habitIcons = ['📚', '🏃', '🧘', '💪', '🎯', '✍️', '🌱', '💧', '🛌', '🍎'];

const getRandomColor = () => habitColors[Math.floor(Math.random() * habitColors.length)];
const getRandomIcon = () => habitIcons[Math.floor(Math.random() * habitIcons.length)];

// Initial habits with realistic history
const createInitialHabits = (): Habit[] => {
  return [
    {
      id: '1',
      name: 'Read 10 pages',
      completedToday: false,
      history: generateDemoHistory(7),
      createdAt: getDateString(6),
      color: '#6366F1',
      icon: '📚',
    },
    {
      id: '2',
      name: 'Walk 5,000 steps',
      completedToday: false,
      history: generateDemoHistory(7),
      createdAt: getDateString(6),
      color: '#10B981',
      icon: '🏃',
    },
    {
      id: '3',
      name: 'Meditate 5 minutes',
      completedToday: false,
      history: generateDemoHistory(7),
      createdAt: getDateString(6),
      color: '#EC4899',
      icon: '🧘',
    },
  ];
};

export const HabitProvider = ({children}: {children: ReactNode}) => {
  const [habits, setHabits] = useState<Habit[]>(createInitialHabits);

  const addHabit = (name: string) => {
    if (name.trim() === '') return;

    const today = getTodayString();
    const newHabit: Habit = {
      id: Date.now().toString(),
      name: name.trim(),
      completedToday: false,
      // New habits only have today in history - no fake past data
      history: [{date: today, completed: false}],
      createdAt: today,
      color: getRandomColor(),
      icon: getRandomIcon(),
    };
    setHabits(prev => [...prev, newHabit]);
  };

  const toggleHabit = (id: string) => {
    const today = getTodayString();
    
    setHabits(prev =>
      prev.map(habit => {
        if (habit.id === id) {
          const newCompletedToday = !habit.completedToday;
          
          // Update or add today's record in history
          const todayIndex = habit.history.findIndex(h => h.date === today);
          let newHistory = [...habit.history];
          
          if (todayIndex >= 0) {
            newHistory[todayIndex] = {date: today, completed: newCompletedToday};
          } else {
            newHistory = [{date: today, completed: newCompletedToday}, ...newHistory];
          }
          
          return {
            ...habit,
            completedToday: newCompletedToday,
            history: newHistory,
          };
        }
        return habit;
      }),
    );
  };

  const getHabitById = (id: string) => {
    return habits.find(habit => habit.id === id);
  };

  const deleteHabit = (id: string) => {
    setHabits(prev => prev.filter(habit => habit.id !== id));
  };

  return (
    <HabitContext.Provider value={{habits, addHabit, toggleHabit, getHabitById, deleteHabit}}>
      {children}
    </HabitContext.Provider>
  );
};

export const useHabits = () => {
  const context = useContext(HabitContext);
  if (context === undefined) {
    throw new Error('useHabits must be used within a HabitProvider');
  }
  return context;
};

// Helper function to get last 7 days status for a habit
export const getLast7DaysStatus = (habit: Habit): {date: string; completed: boolean | null; dayLabel: string}[] => {
  const result: {date: string; completed: boolean | null; dayLabel: string}[] = [];
  const createdDate = new Date(habit.createdAt);
  createdDate.setHours(0, 0, 0, 0);
  
  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);
    const dateString = date.toISOString().split('T')[0];
    
    // Check if habit existed on this day
    const habitExistedOnDay = date >= createdDate;
    
    // Find record for this date
    const record = habit.history.find(h => h.date === dateString);
    
    // Get day label
    let dayLabel: string;
    if (i === 0) {
      dayLabel = 'Today';
    } else if (i === 1) {
      dayLabel = 'Yday';
    } else {
      dayLabel = date.toLocaleDateString('en-US', {weekday: 'short'});
    }
    
    result.push({
      date: dateString,
      completed: habitExistedOnDay ? (record?.completed ?? false) : null,
      dayLabel,
    });
  }
  
  return result;
};
