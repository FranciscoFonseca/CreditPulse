# CreditPulse

A React Native app that tracks user credit balances and payment schedules with an iOS widget integration.

## Features

- **Dashboard**: Overview of credit balances, payment dates, and utilization
- **Payments**: Make payments and view payment history
- **Credit History**: Detailed transaction history with filtering
- **Profile**: User settings and notification preferences
- **iOS Widget**: Home screen widget showing credit info and payment dates
- **Push Notifications**: Payment reminders and low balance alerts
- **Smooth Animations**: Powered by React Native Reanimated

## Tech Stack

- **React Native 0.82.0**
- **TypeScript**
- **React Navigation 7**
- **Zustand** for state management
- **Axios** for API calls
- **React Native Reanimated** for animations
- Emoji-based icons (no vector icon dependency)
- **Push Notifications**
- **iOS WidgetKit** for widgets

## Setup Instructions

### Prerequisites

- Node.js >= 20
- React Native CLI
- Xcode (for iOS development)
- Android Studio (for Android development)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd CreditPulse
```

2. Install dependencies:
```bash
npm install
```

3. Install iOS dependencies:
```bash
cd ios && pod install && cd ..
```

### iOS Setup

1. **App Groups Configuration**:
   - Open `ios/CreditPulse.xcworkspace` in Xcode
   - Select the main app target
   - Go to "Signing & Capabilities"
   - Add "App Groups" capability
   - Create a new group: `group.com.creditpulse.shared`
   - Repeat for the widget extension target

2. **Widget Extension**:
   - The widget extension is already configured in `ios/CreditPulseWidget/`
   - Make sure the widget target is added to your Xcode project
   - Set the same app group for the widget extension

3. **Run on iOS**:
```bash
npm run ios
```

### Android Setup

1. **Run on Android**:
```bash
npm run android
```

## Project Structure

```
src/
├── components/          # Reusable UI components
├── hooks/              # Custom React hooks
│   ├── useNotifications.ts
│   └── useWidget.ts
├── navigation/         # Navigation configuration
│   └── AppNavigator.tsx
├── screens/           # App screens
│   ├── DashboardScreen.tsx
│   ├── PaymentsScreen.tsx
│   ├── HistoryScreen.tsx
│   ├── ProfileScreen.tsx
│   ├── PaymentDetailsScreen.tsx
│   ├── CardDetailsScreen.tsx
│   └── SettingsScreen.tsx
├── services/          # API and external services
│   ├── api.ts
│   ├── notificationService.ts
│   └── widgetService.ts
├── store/             # Zustand state management
│   └── useStore.ts
├── types/             # TypeScript type definitions
│   └── index.ts
└── utils/             # Utility functions
```

## iOS Widget

The iOS widget displays:
- Current available credit
- Next payment due date
- Billing cycle progress bar
- Available in small, medium, and large sizes

### Widget Data Flow

1. React Native app updates credit data
2. Data is stored in shared UserDefaults (App Groups)
3. Widget reads data from shared container
4. Widget updates automatically via WidgetKit

## Screenshots

Place your screenshots under `docs/` and update the filenames if needed.

### Dashboard

![Dashboard](docs/dashboard.png)

### iOS Widgets

Small:

![Widget Small](docs/widget-small.png)

Medium:

![Widget Medium](docs/widget-medium.png)

### Payments (optional)

![Payments](docs/payments.png)

### Card Details (optional)

![Card Details](docs/card-details.png)

## Push Notifications

The app sends notifications for:
- Payment reminders (24 hours before due date)
- Low balance alerts (when utilization > 80%)
- Payment due alerts (when payment is due today)

## Mock API

The app uses a mock API service that simulates:
- Credit card data
- Payment history
- Transaction history
- User profile data

To use a real API, replace the mock data in `src/services/api.ts` with actual API calls.

## Development

### Running the App

```bash
# Start Metro bundler
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

### Building for Production

```bash
# iOS
cd ios && xcodebuild -workspace CreditPulse.xcworkspace -scheme CreditPulse -configuration Release

# Android
cd android && ./gradlew assembleRelease
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.