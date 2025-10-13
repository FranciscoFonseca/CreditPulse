import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { RootStackParamList } from '../types';

type SettingsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Settings'>;

const SettingsScreen: React.FC = () => {
  const navigation = useNavigation<SettingsScreenNavigationProp>();

  const handleSecuritySettings = () => {
    Alert.alert('Security', 'Security settings feature coming soon!');
  };

  const handlePrivacySettings = () => {
    Alert.alert('Privacy', 'Privacy settings feature coming soon!');
  };

  const handleNotificationSettings = () => {
    Alert.alert('Notifications', 'Notification settings feature coming soon!');
  };

  const handleDataSettings = () => {
    Alert.alert('Data', 'Data settings feature coming soon!');
  };

  const handleSupport = () => {
    Alert.alert('Support', 'Support feature coming soon!');
  };

  const handleAbout = () => {
    Alert.alert('About CreditPulse', 'CreditPulse v1.0.0\n\nTrack your credit balances and payment schedules with ease.');
  };

  return (
    <ScrollView style={styles.container}>
      {/* Security */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Security</Text>
        
        <TouchableOpacity style={styles.settingItem} onPress={handleSecuritySettings}>
          <View style={styles.settingInfo}>
            <Text style={{ fontSize: 18 }}>🛡️</Text>
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>Security Settings</Text>
              <Text style={styles.settingDescription}>
                Manage your security preferences
              </Text>
            </View>
          </View>
          <Text style={{ color: '#C7C7CC' }}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem} onPress={handlePrivacySettings}>
          <View style={styles.settingInfo}>
            <Text style={{ fontSize: 18 }}>🔒</Text>
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>Privacy</Text>
              <Text style={styles.settingDescription}>
                Control your privacy settings
              </Text>
            </View>
          </View>
          <Text style={{ color: '#C7C7CC' }}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Notifications */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        
        <TouchableOpacity style={styles.settingItem} onPress={handleNotificationSettings}>
          <View style={styles.settingInfo}>
            <Text style={{ fontSize: 18 }}>🔔</Text>
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>Notification Settings</Text>
              <Text style={styles.settingDescription}>
                Manage your notification preferences
              </Text>
            </View>
          </View>
          <Text style={{ color: '#C7C7CC' }}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Data */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data</Text>
        
        <TouchableOpacity style={styles.settingItem} onPress={handleDataSettings}>
          <View style={styles.settingInfo}>
            <Text style={{ fontSize: 18 }}>☁️</Text>
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>Data Management</Text>
              <Text style={styles.settingDescription}>
                Manage your data and sync settings
              </Text>
            </View>
          </View>
          <Text style={{ color: '#C7C7CC' }}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Support */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Support</Text>
        
        <TouchableOpacity style={styles.settingItem} onPress={handleSupport}>
          <View style={styles.settingInfo}>
            <Text style={{ fontSize: 18 }}>❓</Text>
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>Help & Support</Text>
              <Text style={styles.settingDescription}>
                Get help and contact support
              </Text>
            </View>
          </View>
          <Text style={{ color: '#C7C7CC' }}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem} onPress={handleAbout}>
          <View style={styles.settingInfo}>
            <Text style={{ fontSize: 18 }}>ℹ️</Text>
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>About</Text>
              <Text style={styles.settingDescription}>
                App version and information
              </Text>
            </View>
          </View>
          <Text style={{ color: '#C7C7CC' }}>›</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  section: {
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    marginBottom: 20,
    marginTop: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingText: {
    marginLeft: 12,
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 14,
    color: '#666',
  },
});

export default SettingsScreen;
