import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import RunsTab from '../../components/RunsTab';
import RunningScreen from '../../components/RunningScreen';
import RunSummaryScreen from '../../components/RunSummaryScreen';
import { RunData } from '../../lib/types';

type ScreenState = 'main' | 'running' | 'summary';

export default function RunsScreen() {
  const [currentScreen, setCurrentScreen] = useState<ScreenState>('main');
  const [runData, setRunData] = useState<RunData | null>(null);

  const handleStartRun = () => {
    console.log('Starting run...');
    setCurrentScreen('running');
  };

  const handleStopRun = (data: RunData) => {
    console.log('Stopping run...', data);
    setRunData(data);
    setCurrentScreen('summary');
  };

  const handleBackToMain = () => {
    console.log('Going back to main...');
    setCurrentScreen('main');
    setRunData(null);
  };

  const renderScreen = () => {
    console.log('Current screen state:', currentScreen);
    switch (currentScreen) {
      case 'running':
        return <RunningScreen onStopRun={handleStopRun} />;
      case 'summary':
        return runData ? (
          <RunSummaryScreen runData={runData} onBack={handleBackToMain} />
        ) : null;
      default:
        return <RunsTab onNavigateToRun={handleStartRun} />;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {renderScreen()}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000',
  },
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
}); 