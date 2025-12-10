import React, {useState, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useHabits, Habit} from '../context/HabitContext';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../navigation/types';

const {width} = Dimensions.get('window');

type HomeScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'HomeTabs'
>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

type FilterType = 'all' | 'done' | 'notDone';

const HabitItem = ({
  habit,
  onToggle,
  onPress,
}: {
  habit: Habit;
  onToggle: () => void;
  onPress: () => void;
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const checkAnim = useRef(new Animated.Value(habit.completedToday ? 1 : 0)).current;

  const handleToggle = () => {
    Animated.parallel([
      Animated.sequence([
        Animated.spring(scaleAnim, {
          toValue: 0.95,
          useNativeDriver: true,
          speed: 50,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          speed: 50,
        }),
      ]),
      Animated.spring(checkAnim, {
        toValue: habit.completedToday ? 0 : 1,
        useNativeDriver: true,
        speed: 20,
      }),
    ]).start();
    onToggle();
  };

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <Animated.View
        style={[
          styles.habitCard,
          {transform: [{scale: scaleAnim}]},
        ]}>
        <View style={[styles.habitIconContainer, {backgroundColor: habit.color + '15'}]}>
          <Text style={styles.habitIcon}>{habit.icon}</Text>
        </View>
        <View style={styles.habitContent}>
          <Text style={styles.habitName} numberOfLines={1}>{habit.name}</Text>
          <Text style={styles.habitSubtext}>
            {habit.completedToday ? 'Completed' : 'Tap to complete'}
          </Text>
        </View>
        <TouchableOpacity
          style={[
            styles.checkButton,
            {backgroundColor: habit.completedToday ? habit.color : '#F1F5F9'},
          ]}
          onPress={handleToggle}
          activeOpacity={0.8}>
          <Animated.View style={{
            opacity: checkAnim,
            transform: [{scale: checkAnim}],
          }}>
            <Text style={styles.checkIcon}>✓</Text>
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>
    </TouchableOpacity>
  );
};

const HomeScreen = ({navigation}: Props) => {
  const {habits, addHabit, toggleHabit} = useHabits();
  const [newHabitName, setNewHabitName] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');

  const completedCount = habits.filter(h => h.completedToday).length;
  const totalCount = habits.length;

  const handleAddHabit = () => {
    if (newHabitName.trim()) {
      addHabit(newHabitName);
      setNewHabitName('');
    }
  };

  const filteredHabits = habits.filter(habit => {
    if (filter === 'done') return habit.completedToday;
    if (filter === 'notDone') return !habit.completedToday;
    return true;
  });

  const renderHabit = ({item}: {item: Habit}) => (
    <HabitItem
      habit={item}
      onToggle={() => toggleHabit(item.id)}
      onPress={() => navigation.navigate('HabitDetails', {habitId: item.id})}
    />
  );

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flexContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>{getGreeting()} 👋</Text>
          <Text style={styles.title}>Your Habits</Text>
        </View>

        {/* Progress Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryLeft}>
            <Text style={styles.summaryLabel}>Today's Progress</Text>
            <Text style={styles.summaryValue}>
              <Text style={styles.summaryHighlight}>{completedCount}</Text>
              <Text style={styles.summaryTotal}>/{totalCount}</Text>
            </Text>
          </View>
          <View style={styles.progressRing}>
            <Text style={styles.progressPercent}>
              {totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0}%
            </Text>
          </View>
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterContainer}>
          {(['all', 'done', 'notDone'] as FilterType[]).map(filterType => (
            <TouchableOpacity
              key={filterType}
              style={[
                styles.filterTab,
                filter === filterType && styles.filterTabActive,
              ]}
              onPress={() => setFilter(filterType)}>
              <Text
                style={[
                  styles.filterText,
                  filter === filterType && styles.filterTextActive,
                ]}>
                {filterType === 'all'
                  ? `All (${totalCount})`
                  : filterType === 'done'
                  ? `Done (${completedCount})`
                  : `Pending (${totalCount - completedCount})`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Habits List */}
        <FlatList
          data={filteredHabits}
          renderItem={renderHabit}
          keyExtractor={item => item.id}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>
                {filter === 'done' ? '🎯' : filter === 'notDone' ? '🎉' : '📝'}
              </Text>
              <Text style={styles.emptyTitle}>
                {filter === 'all'
                  ? 'No habits yet'
                  : filter === 'done'
                  ? 'Nothing completed'
                  : 'All done!'}
              </Text>
              <Text style={styles.emptyText}>
                {filter === 'all'
                  ? 'Add your first habit below to get started'
                  : filter === 'done'
                  ? 'Complete a habit to see it here'
                  : 'Great job! All habits completed'}
              </Text>
            </View>
          }
        />

        {/* Add Habit Input */}
        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Add a new habit..."
              placeholderTextColor="#94A3B8"
              value={newHabitName}
              onChangeText={setNewHabitName}
              onSubmitEditing={handleAddHabit}
              returnKeyType="done"
            />
            <TouchableOpacity
              style={[
                styles.addButton,
                !newHabitName.trim() && styles.addButtonDisabled,
              ]}
              onPress={handleAddHabit}
              disabled={!newHabitName.trim()}>
              <Text style={styles.addButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  flexContainer: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  greeting: {
    fontSize: 16,
    color: '#94A3B8',
    fontWeight: '500',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#F8FAFC',
    marginTop: 4,
  },
  summaryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    marginHorizontal: 24,
    marginTop: 16,
    marginBottom: 8,
    padding: 20,
    borderRadius: 20,
  },
  summaryLeft: {},
  summaryLabel: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '500',
  },
  summaryValue: {
    marginTop: 4,
  },
  summaryHighlight: {
    fontSize: 40,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  summaryTotal: {
    fontSize: 24,
    fontWeight: '600',
    color: '#64748B',
  },
  progressRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressPercent: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFF',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 16,
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#1E293B',
  },
  filterTabActive: {
    backgroundColor: '#6366F1',
  },
  filterText: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#FFF',
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  habitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  habitIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  habitIcon: {
    fontSize: 24,
  },
  habitContent: {
    flex: 1,
    marginLeft: 14,
  },
  habitName: {
    fontSize: 17,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  habitSubtext: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  checkButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkIcon: {
    fontSize: 20,
    color: '#FFF',
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  inputContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: '#0F172A',
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 16,
    paddingLeft: 20,
    paddingRight: 6,
    paddingVertical: 6,
  },
  input: {
    flex: 1,
    height: 44,
    fontSize: 16,
    color: '#F8FAFC',
  },
  addButton: {
    width: 44,
    height: 44,
    backgroundColor: '#6366F1',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonDisabled: {
    backgroundColor: '#334155',
  },
  addButtonText: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: '500',
    marginTop: -2,
  },
});

export default HomeScreen;
