import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Switch,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
// import Animated, {
//   useSharedValue,
//   useAnimatedStyle,
//   withSpring,
//   withTiming,
// } from 'react-native-reanimated';
// import Icon from 'react-native-vector-icons/Ionicons';

import { useStore } from '../store/useStore';
// API removed; using local store only

const ProfileScreen: React.FC = () => {
  const navigation = useNavigation();
  const {
    userProfile: user,
    cards,
    updateUserProfile,
  } = useStore();

  const [refreshing, setRefreshing] = useState(false);
  const [notificationSettings, setNotificationSettings] = useState({
    paymentReminders: true,
    lowBalance: true,
    paymentDue: true,
  });

  // Animation values (temporarily disabled)
  // const profileAnimation = useSharedValue(0);
  // const settingsAnimation = useSharedValue(0);

  useEffect(() => {
    if (user && user.notificationPreferences) {
      setNotificationSettings(user.notificationPreferences);
    }
  }, [user]);
  const loadData = async () => {};

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleNotificationToggle = async (setting: keyof typeof notificationSettings) => {
    const newSettings = {
      ...notificationSettings,
      [setting]: !notificationSettings[setting],
    };
    
    setNotificationSettings(newSettings);
    
    updateUserProfile({
      notificationPreferences: newSettings,
    });
  };

  const handleEditProfile = () => {
    Alert.alert('Edit Profile', 'Profile editing feature coming soon!');
  };

  const handleSecuritySettings = () => {
    Alert.alert('Security', 'Security settings feature coming soon!');
  };

  const handlePrivacySettings = () => {
    Alert.alert('Privacy', 'Privacy settings feature coming soon!');
  };

  const handleSupport = () => {
    Alert.alert('Support', 'Support feature coming soon!');
  };

  const handleAbout = () => {
    Alert.alert('About CreditPulse', 'CreditPulse v1.0.0\n\nTrack your credit balances and payment schedules with ease.');
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: () => {
          // Handle sign out logic here
          Alert.alert('Signed Out', 'You have been signed out successfully.');
        }},
      ]
    );
  };

  const getTotalCreditLimit = () => cards.reduce((sum, c) => sum + (c.balance + c.availableCredit), 0);

  const getTotalAvailableCredit = () => cards.reduce((sum, c) => sum + c.availableCredit, 0);

  const getTotalCurrentBalance = () => cards.reduce((sum, c) => sum + c.balance, 0);

  const getCreditUtilization = () => {
    const totalLimit = getTotalCreditLimit();
    const totalBalance = getTotalCurrentBalance();
    return totalLimit > 0 ? (totalBalance / totalLimit) * 100 : 0;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  // const profileAnimatedStyle = useAnimatedStyle(() => {
  //   return {
  //     opacity: profileAnimation.value,
  //     transform: [
  //       {
  //         translateY: withSpring(profileAnimation.value * 20, {
  //           damping: 15,
  //           stiffness: 150,
  //         }),
  //       },
  //     ],
  //   };
  // });

  // const settingsAnimatedStyle = useAnimatedStyle(() => {
  //   return {
  //     opacity: settingsAnimation.value,
  //     transform: [
  //       {
  //         translateY: withSpring(settingsAnimation.value * 20, {
  //           damping: 15,
  //           stiffness: 150,
  //         }),
  //       },
  //     ],
  //   };
  // });

  // no remote loading/error states

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Profile Header */}
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          {false ? (
            <Image source={{ uri: user.avatar }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={{ fontSize: 24 }}>👤</Text>
            </View>
          )}
        </View>
        
        <View style={styles.profileInfo}>
          <Text style={styles.userName}>{user?.name || 'User'}</Text>
          <Text style={styles.userEmail}>{user?.email || 'user@example.com'}</Text>
        </View>
        
        <TouchableOpacity style={styles.editButton} onPress={handleEditProfile}>
          <Text style={{ fontSize: 16, color: '#007AFF' }}>✏️</Text>
        </TouchableOpacity>
      </View>

      {/* Credit Summary */}
      <View style={styles.creditSummary}>
        <Text style={styles.sectionTitle}>Credit Summary</Text>
        
        <View style={styles.summaryGrid}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Total Credit Limit</Text>
            <Text style={styles.summaryValue}>
              {formatCurrency(getTotalCreditLimit())}
            </Text>
          </View>
          
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Available Credit</Text>
            <Text style={[styles.summaryValue, { color: '#4CAF50' }]}>
              {formatCurrency(getTotalAvailableCredit())}
            </Text>
          </View>
          
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Current Balance</Text>
            <Text style={styles.summaryValue}>
              {formatCurrency(getTotalCurrentBalance())}
            </Text>
          </View>
          
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Credit Utilization</Text>
            <Text style={[
              styles.summaryValue,
              { 
                color: getCreditUtilization() < 30 ? '#4CAF50' : 
                       getCreditUtilization() < 70 ? '#FF9800' : '#F44336'
              }
            ]}>
              {getCreditUtilization().toFixed(1)}%
            </Text>
          </View>
        </View>
      </View>

      {/* Settings */}
      <View style={styles.settingsSection}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={{ fontSize: 18 }}>🔔</Text>
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>Payment Reminders</Text>
              <Text style={styles.settingDescription}>
                Get notified about upcoming payments
              </Text>
            </View>
          </View>
          <Switch
            value={notificationSettings.paymentReminders}
            onValueChange={() => handleNotificationToggle('paymentReminders')}
            trackColor={{ false: '#E5E5E7', true: '#007AFF' }}
            thumbColor="#FFF"
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={{ fontSize: 18 }}>⚠️</Text>
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>Low Balance Alerts</Text>
              <Text style={styles.settingDescription}>
                Get notified when credit is running low
              </Text>
            </View>
          </View>
          <Switch
            value={notificationSettings.lowBalance}
            onValueChange={() => handleNotificationToggle('lowBalance')}
            trackColor={{ false: '#E5E5E7', true: '#007AFF' }}
            thumbColor="#FFF"
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={{ fontSize: 18 }}>⏰</Text>
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>Payment Due Alerts</Text>
              <Text style={styles.settingDescription}>
                Get notified when payments are due soon
              </Text>
            </View>
          </View>
          <Switch
            value={notificationSettings.paymentDue}
            onValueChange={() => handleNotificationToggle('paymentDue')}
            trackColor={{ false: '#E5E5E7', true: '#007AFF' }}
            thumbColor="#FFF"
          />
        </View>
      </View>

      {/* Account Settings */}
      <View style={styles.settingsSection}>
        <Text style={styles.sectionTitle}>Account</Text>
        
        <TouchableOpacity style={styles.settingItem} onPress={handleSecuritySettings}>
          <View style={styles.settingInfo}>
            <Text style={{ fontSize: 18 }}>🛡️</Text>
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>Security</Text>
              <Text style={styles.settingDescription}>
                Manage your security settings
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

      {/* Support */}
      <View style={styles.settingsSection}>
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

      {/* Sign Out */}
      <View style={styles.signOutSection}>
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Text style={{ color: '#F44336', marginRight: 8 }}>🚪</Text>
          <Text style={styles.signOutText}>Sign Out</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginVertical: 16,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  profileHeader: {
    backgroundColor: '#FFF',
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarContainer: {
    marginRight: 16,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  avatarPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F2F2F7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    color: '#666',
  },
  editButton: {
    padding: 8,
  },
  creditSummary: {
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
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
    marginBottom: 16,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  summaryItem: {
    width: '48%',
    marginBottom: 16,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1C1C1E',
  },
  settingsSection: {
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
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
  signOutSection: {
    marginHorizontal: 20,
    marginBottom: 40,
  },
  signOutButton: {
    backgroundColor: '#FFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  signOutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F44336',
    marginLeft: 8,
  },
});

export default ProfileScreen;
