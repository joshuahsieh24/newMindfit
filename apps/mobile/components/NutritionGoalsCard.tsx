import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, TextInput } from 'react-native';
import { MotiView } from 'moti';
import * as Haptics from 'expo-haptics';
import { getTodayNutritionGoal, updateWaterCups, toggleMetGoal, updateNote, updateEnergyMood, getSmartTip, type NutritionGoal } from '../lib/nutrition';

const NutritionGoalsCard: React.FC = () => {
  const [goal, setGoal] = useState<NutritionGoal>({
    date: new Date().toISOString().split('T')[0],
    met_goal: false,
    water_cups: 0,
    energy_mood: null,
    note: '',
  });
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [smartTip, setSmartTip] = useState<string | null>(null);

  useEffect(() => {
    loadGoal();
  }, []);

  useEffect(() => {
    // Update smart tip when goal changes
    updateSmartTip();
  }, [goal]);

  const loadGoal = async () => {
    try {
      const todayGoal = await getTodayNutritionGoal();
      setGoal(todayGoal);
      setNoteText(todayGoal.note || '');
    } catch (error) {
      console.error('Error loading nutrition goal:', error);
    }
  };

  const updateSmartTip = async () => {
    try {
      const tip = await getSmartTip();
      setSmartTip(tip);
    } catch (error) {
      console.error('Error updating smart tip:', error);
    }
  };

  const handleWaterCupPress = async (index: number) => {
    try {
      const newCups = index + 1;
      await updateWaterCups(newCups);
      setGoal(prev => ({ ...prev, water_cups: newCups }));
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      console.error('Error updating water cups:', error);
    }
  };

  const handleEnergyMoodPress = async (mood: string) => {
    try {
      await updateEnergyMood(mood);
      setGoal(prev => ({ ...prev, energy_mood: mood }));
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      console.error('Error updating energy mood:', error);
    }
  };

  const handleToggleGoal = async () => {
    try {
      await toggleMetGoal();
      setGoal(prev => ({ ...prev, met_goal: !prev.met_goal }));
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (error) {
      console.error('Error toggling goal:', error);
    }
  };

  const handleSaveNote = async () => {
    try {
      await updateNote(noteText);
      setGoal(prev => ({ ...prev, note: noteText }));
      setShowNoteModal(false);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      console.error('Error saving note:', error);
    }
  };

  const renderWaterCups = () => {
    return (
      <View style={styles.waterCupsContainer}>
        <Text style={styles.sectionTitle}>Water (cups)</Text>
        <View style={styles.cupsRow}>
          {Array.from({ length: 8 }, (_, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.cup,
                index < goal.water_cups && styles.cupFilled
              ]}
              onPress={() => handleWaterCupPress(index)}
            >
              <Text style={[
                styles.cupText,
                index < goal.water_cups && styles.cupTextFilled
              ]}>
                💧
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const renderEnergyMood = () => {
    const moods = [
      { emoji: '😊', label: 'Great' },
      { emoji: '😐', label: 'Okay' },
      { emoji: '😫', label: 'Low' }
    ];

    return (
      <View style={styles.energyMoodContainer}>
        <Text style={styles.sectionTitle}>Energy today?</Text>
        <View style={styles.moodRow}>
          {moods.map((mood, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.moodButton,
                goal.energy_mood === mood.emoji && styles.moodButtonSelected
              ]}
              onPress={() => handleEnergyMoodPress(mood.emoji)}
            >
              <Text style={styles.moodEmoji}>{mood.emoji}</Text>
              <Text style={[
                styles.moodLabel,
                goal.energy_mood === mood.emoji && styles.moodLabelSelected
              ]}>
                {mood.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  return (
    <>
      <MotiView
        from={{ opacity: 0, translateY: 20 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 300 }}
        style={styles.card}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Nutrition Goal</Text>
          <TouchableOpacity
            style={[styles.toggleButton, goal.met_goal && styles.toggleButtonActive]}
            onPress={handleToggleGoal}
          >
            <Text style={[styles.toggleText, goal.met_goal && styles.toggleTextActive]}>
              {goal.met_goal ? '✅' : '❌'}
            </Text>
          </TouchableOpacity>
        </View>

        {renderWaterCups()}
        {renderEnergyMood()}

        <TouchableOpacity
          style={styles.noteButton}
          onPress={() => setShowNoteModal(true)}
        >
          <Text style={styles.noteButtonText}>Add note</Text>
        </TouchableOpacity>

        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: 'timing', duration: 200 }}
          style={styles.tapForMoreContainer}
        >
          <Text style={styles.tapForMoreText}>Tap for more</Text>
        </MotiView>
      </MotiView>

      {/* Smart Tip */}
      {smartTip && (
        <MotiView
          from={{ opacity: 0, translateY: 10 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 300 }}
          style={styles.smartTipContainer}
        >
          <Text style={styles.smartTipText}>{smartTip}</Text>
        </MotiView>
      )}

      {/* Note Modal */}
      <Modal
        visible={showNoteModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Note</Text>
            <TouchableOpacity onPress={() => setShowNoteModal(false)}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <TextInput
            style={styles.noteInput}
            placeholder="How did you feel about nutrition today?"
            placeholderTextColor="#8E8E93"
            value={noteText}
            onChangeText={setNoteText}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSaveNote}
          >
            <Text style={styles.saveButtonText}>Save Note</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  toggleButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2C2C2E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleButtonActive: {
    backgroundColor: '#34C759',
  },
  toggleText: {
    fontSize: 20,
  },
  toggleTextActive: {
    color: '#FFFFFF',
  },
  waterCupsContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  cupsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cup: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2C2C2E',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  cupFilled: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  cupText: {
    fontSize: 16,
    opacity: 0.5,
  },
  cupTextFilled: {
    opacity: 1,
  },
  energyMoodContainer: {
    marginBottom: 20,
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  moodButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: '#2C2C2E',
    marginHorizontal: 4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  moodButtonSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  moodEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  moodLabel: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
  },
  moodLabelSelected: {
    color: '#FFFFFF',
  },
  noteButton: {
    backgroundColor: '#2C2C2E',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  noteButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '500',
  },
  tapForMoreContainer: {
    alignItems: 'center',
  },
  tapForMoreText: {
    fontSize: 14,
    color: '#8E8E93',
    fontStyle: 'italic',
  },
  smartTipContainer: {
    backgroundColor: '#1C1C1E',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  smartTipText: {
    fontSize: 14,
    color: '#007AFF',
    textAlign: 'center',
    fontWeight: '500',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C2E',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  closeButton: {
    fontSize: 24,
    color: '#8E8E93',
  },
  noteInput: {
    backgroundColor: '#1C1C1E',
    borderRadius: 8,
    padding: 16,
    margin: 20,
    fontSize: 16,
    color: '#FFFFFF',
    minHeight: 120,
  },
  saveButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 16,
    margin: 20,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default NutritionGoalsCard; 