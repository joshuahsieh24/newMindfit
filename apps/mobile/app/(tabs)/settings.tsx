import React from 'react';
import { SafeAreaView } from 'react-native';
import SettingsPage from '../../components/SettingsPage';

export default function SettingsScreen() {
  const handleLogout = () => {
    // Handle logout logic here
    console.log('Logout pressed');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#000' }}>
      <SettingsPage onLogout={handleLogout} />
    </SafeAreaView>
  );
} 