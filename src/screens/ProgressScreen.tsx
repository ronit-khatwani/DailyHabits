import React from 'react';
import {View, Text, StyleSheet, ScrollView, Dimensions} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useHabits, getLast7DaysStatus} from '../context/HabitContext';

const {width} = Dimensions.get('window');

const ProgressScreen = () => {
  const {habits} = useHabits();

  const totalHabits = habits.length;
  const completedHabits = habits.filter(h => h.completedToday).length;
  const progress = totalHabits > 0 ? completedHabits / totalHabits : 0;
  const percentage = Math.round(progress * 100);

  // Calculate streak (consecutive days with at least 1 habit done)
  const calculateStreak = (): number => {
    if (habits.length === 0) return 0;

    let streak = 0;
    for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
      const dateToCheck = new Date();
      dateToCheck.setDate(dateToCheck.getDate() - dayIndex);
      const dateString = dateToCheck.toISOString().split('T')[0];
      
      const anyCompletedThisDay = habits.some(habit => 
        habit.history.some(h => h.date === dateString && h.completed)
      );
      
      if (anyCompletedThisDay) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  const streak = calculateStreak();

  const getMessage = () => {
    if (totalHabits === 0) {
      return {emoji: '📝', text: 'Add habits to start tracking'};
    }
    if (completedHabits === totalHabits) {
      return {emoji: '🔥', text: 'Perfect day! All habits done!'};
    }
    if (completedHabits === 0) {
      return {emoji: '💪', text: 'Ready to crush it today?'};
    }
    if (progress >= 0.5) {
      return {emoji: '⭐', text: 'Great momentum! Keep going!'};
    }
    return {emoji: '🌱', text: 'Every step counts!'};
  };

  const message = getMessage();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Progress</Text>
          <Text style={styles.date}>
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </Text>
        </View>

        {/* Main Progress Card */}
        <View style={styles.progressCard}>
          <View style={styles.progressCircle}>
            <View style={[styles.progressCircleInner, {
              borderColor: percentage === 100 ? '#10B981' : '#6366F1',
            }]}>
              <Text style={styles.progressPercent}>{percentage}%</Text>
              <Text style={styles.progressSubtext}>Complete</Text>
            </View>
          </View>
          
          <View style={styles.progressStats}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{completedHabits}</Text>
              <Text style={styles.statLabel}>Done</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{totalHabits - completedHabits}</Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{totalHabits}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
          </View>
        </View>

        {/* Message Card */}
        <View style={styles.messageCard}>
          <Text style={styles.messageEmoji}>{message.emoji}</Text>
          <Text style={styles.messageText}>{message.text}</Text>
        </View>

        {/* Streak Card */}
        <View style={styles.streakCard}>
          <View style={styles.streakHeader}>
            <Text style={styles.streakIcon}>🔥</Text>
            <View>
              <Text style={styles.streakValue}>{streak} Day Streak</Text>
              <Text style={styles.streakSubtext}>
                {streak === 0
                  ? 'Complete a habit to start'
                  : streak === 1
                  ? 'Keep it up tomorrow!'
                  : `${streak} days with progress!`}
              </Text>
            </View>
          </View>
          <View style={styles.streakDots}>
            {[...Array(7)].map((_, i) => (
              <View
                key={i}
                style={[
                  styles.streakDot,
                  i < streak && styles.streakDotActive,
                ]}
              />
            ))}
          </View>
        </View>

        {/* Weekly Overview */}
        <View style={styles.weeklyCard}>
          <Text style={styles.sectionTitle}>This Week</Text>
          <View style={styles.weekDays}>
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => {
              const today = new Date().getDay();
              const isToday = index === today;
              const isPast = index < today;
              
              // Calculate completion rate for each day
              let dayCompletion = 0;
              if (isPast || isToday) {
                const daysAgo = today - index;
                const dateToCheck = new Date();
                dateToCheck.setDate(dateToCheck.getDate() - daysAgo);
                const dateString = dateToCheck.toISOString().split('T')[0];
                
                const completedCount = habits.filter(habit =>
                  habit.history.some(h => h.date === dateString && h.completed)
                ).length;
                dayCompletion = totalHabits > 0 ? completedCount / totalHabits : 0;
              }
              
              return (
                <View key={index} style={styles.weekDay}>
                  <Text style={[styles.weekDayLabel, isToday && styles.weekDayLabelActive]}>
                    {day}
                  </Text>
                  <View style={[
                    styles.weekDayDot,
                    isToday && styles.weekDayDotToday,
                    isPast && dayCompletion > 0 && styles.weekDayDotCompleted,
                    isPast && dayCompletion === 1 && styles.weekDayDotPerfect,
                  ]}>
                    {(isPast || isToday) && dayCompletion > 0 && (
                      <Text style={styles.weekDayCheck}>✓</Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  date: {
    fontSize: 15,
    color: '#64748B',
    marginTop: 4,
  },
  progressCard: {
    backgroundColor: '#1E293B',
    marginHorizontal: 24,
    marginTop: 20,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
  },
  progressCircle: {
    marginBottom: 24,
  },
  progressCircleInner: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 8,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressPercent: {
    fontSize: 36,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  progressSubtext: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 2,
  },
  progressStats: {
    flexDirection: 'row',
    width: '100%',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  statLabel: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#334155',
  },
  messageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    marginHorizontal: 24,
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
  },
  messageEmoji: {
    fontSize: 32,
    marginRight: 16,
  },
  messageText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#F8FAFC',
    flex: 1,
  },
  streakCard: {
    backgroundColor: '#1E293B',
    marginHorizontal: 24,
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
  },
  streakHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  streakIcon: {
    fontSize: 36,
    marginRight: 14,
  },
  streakValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  streakSubtext: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 2,
  },
  streakDots: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  streakDot: {
    width: 36,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#334155',
  },
  streakDotActive: {
    backgroundColor: '#F59E0B',
  },
  weeklyCard: {
    backgroundColor: '#1E293B',
    marginHorizontal: 24,
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 16,
  },
  weekDays: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  weekDay: {
    alignItems: 'center',
  },
  weekDayLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 8,
  },
  weekDayLabelActive: {
    color: '#6366F1',
  },
  weekDayDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#334155',
    justifyContent: 'center',
    alignItems: 'center',
  },
  weekDayDotToday: {
    borderWidth: 2,
    borderColor: '#6366F1',
  },
  weekDayDotCompleted: {
    backgroundColor: '#6366F1',
  },
  weekDayDotPerfect: {
    backgroundColor: '#10B981',
  },
  weekDayCheck: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default ProgressScreen;
