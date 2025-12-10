import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useHabits, getLast7DaysStatus} from '../context/HabitContext';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {RootStackParamList} from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'HabitDetails'>;

const HabitDetailsScreen = ({route, navigation}: Props) => {
  const {habitId} = route.params;
  const {getHabitById, toggleHabit, deleteHabit} = useHabits();
  const habit = getHabitById(habitId);

  if (!habit) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>🔍</Text>
          <Text style={styles.errorText}>Habit not found</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const last7Days = getLast7DaysStatus(habit);
  const completedDays = last7Days.filter(d => d.completed === true).length;
  const trackableDays = last7Days.filter(d => d.completed !== null).length;
  const successRate = trackableDays > 0 ? Math.round((completedDays / trackableDays) * 100) : 0;

  const handleDelete = () => {
    Alert.alert(
      'Delete Habit',
      `Are you sure you want to delete "${habit.name}"?`,
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteHabit(habit.id);
            navigation.goBack();
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Header Card */}
        <View style={styles.headerCard}>
          <View style={[styles.iconContainer, {backgroundColor: habit.color + '20'}]}>
            <Text style={styles.habitIcon}>{habit.icon}</Text>
          </View>
          <Text style={styles.habitName}>{habit.name}</Text>
          <View style={[styles.statusBadge, habit.completedToday && styles.statusBadgeComplete]}>
            <Text style={[styles.statusText, habit.completedToday && styles.statusTextComplete]}>
              {habit.completedToday ? '✓ Completed Today' : 'Not Done Yet'}
            </Text>
          </View>
        </View>

        {/* Toggle Button */}
        <TouchableOpacity
          style={[styles.toggleButton, {backgroundColor: habit.completedToday ? '#334155' : habit.color}]}
          onPress={() => toggleHabit(habit.id)}
          activeOpacity={0.8}>
          <Text style={styles.toggleButtonText}>
            {habit.completedToday ? 'Mark as Incomplete' : 'Mark as Complete'}
          </Text>
        </TouchableOpacity>

        {/* 7-Day History */}
        <View style={styles.historyCard}>
          <Text style={styles.sectionTitle}>Last 7 Days</Text>
          <Text style={styles.sectionSubtitle}>
            {trackableDays === 0 
              ? 'Just started tracking' 
              : `${completedDays} of ${trackableDays} days completed`}
          </Text>

          <View style={styles.historyGrid}>
            {last7Days.map((day, index) => (
              <View key={index} style={styles.dayItem}>
                <View
                  style={[
                    styles.dayCircle,
                    day.completed === true && styles.dayCompleted,
                    day.completed === false && styles.dayMissed,
                    day.completed === null && styles.dayNotTracked,
                  ]}>
                  {day.completed === true && <Text style={styles.dayCheck}>✓</Text>}
                  {day.completed === false && <Text style={styles.dayX}>×</Text>}
                  {day.completed === null && <Text style={styles.dayDash}>–</Text>}
                </View>
                <Text style={[styles.dayLabel, index === 0 && styles.dayLabelToday]}>
                  {day.dayLabel}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Stats Card */}
        <View style={styles.statsCard}>
          <Text style={styles.sectionTitle}>Statistics</Text>
          
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, {color: habit.color}]}>{completedDays}</Text>
              <Text style={styles.statLabel}>Days Done</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{trackableDays - completedDays}</Text>
              <Text style={styles.statLabel}>Days Missed</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, {color: '#10B981'}]}>{successRate}%</Text>
              <Text style={styles.statLabel}>Success Rate</Text>
            </View>
          </View>

          {/* Progress Bar */}
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBar, {width: `${successRate}%`, backgroundColor: habit.color}]} />
          </View>
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Created</Text>
            <Text style={styles.infoValue}>
              {new Date(habit.createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Tracking Days</Text>
            <Text style={styles.infoValue}>{trackableDays} days</Text>
          </View>
        </View>

        {/* Delete Button */}
        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Text style={styles.deleteButtonText}>Delete Habit</Text>
        </TouchableOpacity>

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
    paddingBottom: 40,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  backButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  headerCard: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 24,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  habitIcon: {
    fontSize: 40,
  },
  habitName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#F8FAFC',
    textAlign: 'center',
    marginBottom: 12,
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#334155',
  },
  statusBadgeComplete: {
    backgroundColor: '#10B98120',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94A3B8',
  },
  statusTextComplete: {
    color: '#10B981',
  },
  toggleButton: {
    marginHorizontal: 24,
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  toggleButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '600',
  },
  historyCard: {
    backgroundColor: '#1E293B',
    marginHorizontal: 24,
    marginTop: 24,
    borderRadius: 20,
    padding: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
    marginBottom: 20,
  },
  historyGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayItem: {
    alignItems: 'center',
  },
  dayCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  dayCompleted: {
    backgroundColor: '#10B981',
  },
  dayMissed: {
    backgroundColor: '#334155',
  },
  dayNotTracked: {
    backgroundColor: '#1E293B',
    borderWidth: 2,
    borderColor: '#334155',
    borderStyle: 'dashed',
  },
  dayCheck: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  dayX: {
    color: '#64748B',
    fontSize: 20,
    fontWeight: '600',
  },
  dayDash: {
    color: '#475569',
    fontSize: 18,
    fontWeight: '600',
  },
  dayLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  dayLabelToday: {
    color: '#6366F1',
    fontWeight: '700',
  },
  statsCard: {
    backgroundColor: '#1E293B',
    marginHorizontal: 24,
    marginTop: 16,
    borderRadius: 20,
    padding: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    marginTop: 16,
    marginBottom: 20,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  statLabel: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#334155',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  infoCard: {
    backgroundColor: '#1E293B',
    marginHorizontal: 24,
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 15,
    color: '#64748B',
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  infoDivider: {
    height: 1,
    backgroundColor: '#334155',
    marginVertical: 14,
  },
  deleteButton: {
    marginHorizontal: 24,
    marginTop: 24,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  deleteButtonText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default HabitDetailsScreen;
