import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
  Dimensions,
  TouchableOpacity,
} from 'react-native';

// Screens
import DashboardScreen from './src/screens/DashboardScreen';
import PaymentsScreen from './src/screens/PaymentsScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import PaymentDetailsScreen from './src/screens/PaymentDetailsScreen';
import CardDetailsScreen from './src/screens/CardDetailsScreen';
import SettingsScreen from './src/screens/SettingsScreen';

// Credit Card Component
function CreditCard({ card, isActive, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.cardContainer}>
      <View style={[
        styles.creditCard,
        isActive ? styles.activeCard : styles.inactiveCard,
        { backgroundColor: card.color }
      ]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardType}>{card.type}</Text>
          <Text style={styles.cardChip}>💳</Text>
        </View>
        <View style={styles.cardNumber}>
          <Text style={styles.cardNumberText}>{card.number}</Text>
        </View>
        <View style={styles.cardFooter}>
          <View>
            <Text style={styles.cardLabel}>CARD HOLDER</Text>
            <Text style={styles.cardValue}>{card.holder}</Text>
          </View>
          <View>
            <Text style={styles.cardLabel}>EXPIRES</Text>
            <Text style={styles.cardValue}>{card.expiry}</Text>
          </View>
        </View>
        <View style={styles.cardBalance}>
          <Text style={styles.balanceLabel}>Available Credit</Text>
          <Text style={styles.balanceAmount}>{card.balance}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

// Credit Card Carousel Component
function CreditCardCarousel() {
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  
  const cards = [
    {
      id: 1,
      type: 'VISA',
      number: '**** **** **** 1234',
      holder: 'JOHN DOE',
      expiry: '12/26',
      balance: '$7,550.00',
      color: '#1a1a2e',
    },
    {
      id: 2,
      type: 'MASTERCARD',
      number: '**** **** **** 5678',
      holder: 'JOHN DOE',
      expiry: '08/27',
      balance: '$5,200.00',
      color: '#16213e',
    },
    {
      id: 3,
      type: 'AMEX',
      number: '**** ****** *9012',
      holder: 'JOHN DOE',
      expiry: '03/28',
      balance: '$12,000.00',
      color: '#0f3460',
    },
  ];

  const screenWidth = Dimensions.get('window').width;
  const cardWidth = screenWidth - 60; // 30px margin on each side

  return (
    <View style={styles.carouselContainer}>
      <Text style={styles.carouselTitle}>Your Cards</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={cardWidth + 20}
        decelerationRate="fast"
        contentContainerStyle={styles.carouselContent}
        onMomentumScrollEnd={(event) => {
          const index = Math.round(event.nativeEvent.contentOffset.x / (cardWidth + 20));
          setActiveCardIndex(index);
        }}
      >
        {cards.map((card, index) => (
          <CreditCard
            key={card.id}
            card={card}
            isActive={index === activeCardIndex}
            onPress={() => setActiveCardIndex(index)}
          />
        ))}
      </ScrollView>
      <View style={styles.carouselDots}>
        {cards.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              index === activeCardIndex ? styles.activeDot : styles.inactiveDot
            ]}
          />
        ))}
      </View>
    </View>
  );
}

// Note: Actual screen implementations are in ./src/screens

// Navigation Setup
const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopColor: '#e0e0e0',
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#666',
        headerStyle: {
          backgroundColor: '#007AFF',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}>
      <Tab.Screen 
        name="Dashboard" 
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>🏠</Text>,
        }}
      />
      <Tab.Screen 
        name="Payments" 
        component={PaymentsScreen}
        options={{
          tabBarLabel: 'Payments',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>💳</Text>,
        }}
      />
      <Tab.Screen 
        name="History" 
        component={HistoryScreen}
        options={{
          tabBarLabel: 'History',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>📊</Text>,
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>👤</Text>,
        }}
      />
    </Tab.Navigator>
  );
}

function App(): React.JSX.Element {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Main" component={TabNavigator} />
        <Stack.Screen name="PaymentDetails" component={PaymentDetailsScreen} />
        <Stack.Screen name="CardDetails" component={CardDetailsScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#007AFF',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    marginBottom: 30,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  balance: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  payment: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  amount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF3B30',
  },
  credit: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#34C759',
  },
  utilization: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF9500',
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FF9500',
    borderRadius: 4,
  },
  // Screen styles
  screenContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  screenContent: {
    flex: 1,
    padding: 20,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  screenSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
    textAlign: 'center',
  },
  paymentItem: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
    paddingVertical: 4,
  },
  historyItem: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
    paddingVertical: 4,
  },
  profileItem: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
    paddingVertical: 4,
  },
  // Credit Card Carousel Styles
  carouselContainer: {
    marginBottom: 20,
  },
  carouselTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 15,
    textAlign: 'center',
  },
  carouselContent: {
    paddingHorizontal: 20,
  },
  cardContainer: {
    marginRight: 20,
  },
  creditCard: {
    width: Dimensions.get('window').width - 60,
    height: 200,
    borderRadius: 16,
    padding: 20,
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  activeCard: {
    transform: [{ scale: 1.02 }],
  },
  inactiveCard: {
    opacity: 0.8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardType: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  cardChip: {
    fontSize: 24,
  },
  cardNumber: {
    marginVertical: 20,
  },
  cardNumberText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  cardLabel: {
    color: '#fff',
    fontSize: 10,
    opacity: 0.7,
    letterSpacing: 1,
  },
  cardValue: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  cardBalance: {
    alignItems: 'flex-end',
  },
  balanceLabel: {
    color: '#fff',
    fontSize: 10,
    opacity: 0.7,
  },
  balanceAmount: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  carouselDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 15,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: '#007AFF',
  },
  inactiveDot: {
    backgroundColor: '#ccc',
  },
});

export default App;