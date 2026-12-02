# CreditPulse

A React Native credit tracker with a **native iOS home-screen widget**. The app keeps balances, payment due dates and utilization in a Zustand store, and pushes that data through a **Swift native module** into an **App Group** that a **WidgetKit** extension reads, so the widget always mirrors the app.

> Built as a showcase for React Native and native iOS integration: TypeScript on the JS side, Swift and SwiftUI on the native side, and a typed bridge between them.

<p>
  <img src="docs/dashboard.png" alt="Dashboard" width="260" />
  <img src="docs/payments.png" alt="Payments" width="260" />
  <img src="docs/card-details.png" alt="Card details" width="260" />
</p>

<p>
  <img src="docs/widget-small.png" alt="Small widget" height="150" />
  <img src="docs/widget-medium.png" alt="Medium widget" height="150" />
</p>

## Highlights

- **Native iOS widget (WidgetKit + SwiftUI).** Small and medium home-screen widgets with balance, available credit, next payment and utilization.
- **Custom native module.** A Swift bridge (`CreditPulseWidgetBridge`) exposes promise-based `updateWidgetData` and `reloadWidget` methods to JavaScript.
- **Shared App Group storage.** The app and the widget extension share data via `UserDefaults(suiteName:)`, and the bridge calls `WidgetCenter.reloadAllTimelines()` on every update.
- **Reactive sync.** A `useWidget()` hook watches the store and pushes fresh totals to the widget whenever cards, payments or transactions change.
- **State management with Zustand**, persisted with AsyncStorage.
- **Local notifications** (Notifee) for payment reminders, due-today alerts and high-utilization warnings.

## Architecture

```
┌──────────────────────── React Native (TypeScript) ────────────────────────┐
│  Screens ─► Zustand store ─► useWidget() ─► WidgetService.syncDataToWidget │
│                                                     │ NativeModules        │
└─────────────────────────────────────────────────────┼──────────────────────┘
                                                      ▼
┌────────────────────────────── iOS app (Swift) ────────────────────────────┐
│  CreditPulseWidgetBridge.swift  (exported with RCT_EXTERN_MODULE in .m)   │
│    updateWidgetData(data) ─► UserDefaults(suiteName: App Group)           │
│                           ─► WidgetCenter.shared.reloadAllTimelines()     │
└────────────────────────────────────┬──────────────────────────────────────┘
                                     │ shared App Group container
                                     ▼
┌─────────────────────── Widget extension (SwiftUI + WidgetKit) ────────────┐
│  TimelineProvider reads "widgetData" ─► SmallWidgetView / MediumWidgetView │
└───────────────────────────────────────────────────────────────────────────┘
```

| Layer | File |
|---|---|
| Hook that syncs the store to the widget | [`src/hooks/useWidget.ts`](src/hooks/useWidget.ts) |
| Typed wrapper around the native module | [`src/services/widgetService.ts`](src/services/widgetService.ts) |
| Swift native module | [`ios/CreditPulseWidgetBridge.swift`](ios/CreditPulseWidgetBridge.swift) |
| Objective-C export | [`ios/CreditPulseWidgetBridge.m`](ios/CreditPulseWidgetBridge.m) |
| Widget timeline and SwiftUI views | [`ios/CreditPulseWidget/CreditPulseWidget.swift`](ios/CreditPulseWidget/CreditPulseWidget.swift) |
| Global state | [`src/store/useStore.ts`](src/store/useStore.ts) |

## Tech stack

React Native · TypeScript · Zustand · React Navigation (stack + bottom tabs) · Reanimated · Notifee · AsyncStorage · Axios · Swift · SwiftUI · WidgetKit

## Features

- **Dashboard:** total available credit, utilization bar, card carousel and days until the next payment
- **Payments:** upcoming payments with due-soon highlighting, and a payment flow
- **History:** transaction history with filtering
- **Card details:** per-card balance, limit and upcoming payments
- **Profile & settings:** notification preferences
- **Widgets:** small and medium sizes on the iOS home screen

The app runs on a mock API ([`src/services/api.ts`](src/services/api.ts)). Mock dates are generated relative to today, so payment countdowns always look realistic. Replace the mock data with real endpoints to connect a backend.

## Running locally

Requirements: Node 18+, Xcode, CocoaPods, and Android Studio for Android.

```bash
git clone https://github.com/FranciscoFonseca/CreditPulse.git
cd CreditPulse
yarn install
cd ios && pod install && cd ..
yarn ios        # or: yarn android
```

### Widget setup (iOS)

The app and the widget share data through the App Group `group.com.francisco.CreditPulse`. If you change the bundle identifier or signing team:

1. Open `ios/CreditPulse.xcworkspace` in Xcode.
2. For both the **CreditPulse** and **CreditPulseWidgetExtension** targets, open *Signing & Capabilities → App Groups* and select the same group.
3. If you rename the group, update it in `CreditPulseWidgetBridge.swift` and `CreditPulseWidget/CreditPulseWidget.swift`.

Run the app once, then long-press the home screen and add the **CreditPulse** widget.

## Project structure

```
src/
├── hooks/         useNotifications.ts, useWidget.ts
├── navigation/    AppNavigator.tsx
├── screens/       Dashboard, Payments, History, Profile, PaymentDetails, CardDetails, Settings
├── services/      api.ts (mock), notificationService.ts, widgetService.ts
├── store/         useStore.ts (Zustand + persist)
├── types/         shared TypeScript types
└── utils/         dates.ts
ios/
├── CreditPulseWidgetBridge.swift / .m    native module
└── CreditPulseWidget/                    WidgetKit extension
```

## Author

**Francisco Fonseca**, Senior Full Stack Developer (React Native · TypeScript · Node.js)
[LinkedIn](https://www.linkedin.com/in/franciscofonseca-dev/) · [Portfolio](https://franciscofonseca.github.io/)

## License

MIT
