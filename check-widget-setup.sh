#!/bin/bash

echo "🔍 Checking CreditPulse Widget Setup..."
echo ""

# Check if widget files exist
echo "📁 Checking widget files:"
if [ -f "ios/CreditPulseWidget/CreditPulseWidget.swift" ]; then
    echo "✅ CreditPulseWidget.swift exists"
else
    echo "❌ CreditPulseWidget.swift missing"
fi

if [ -f "ios/CreditPulseWidget/CreditPulseWidgetBundle.swift" ]; then
    echo "✅ CreditPulseWidgetBundle.swift exists"
else
    echo "❌ CreditPulseWidgetBundle.swift missing"
fi

if [ -f "ios/CreditPulseWidget/Info.plist" ]; then
    echo "✅ Info.plist exists"
else
    echo "❌ Info.plist missing"
fi

echo ""

# Check if bridge files exist
echo "🌉 Checking bridge files:"
if [ -f "ios/CreditPulse/CreditPulseWidgetBridge.swift" ]; then
    echo "✅ CreditPulseWidgetBridge.swift exists"
else
    echo "❌ CreditPulseWidgetBridge.swift missing"
fi

if [ -f "ios/CreditPulse/CreditPulseWidgetBridge.m" ]; then
    echo "✅ CreditPulseWidgetBridge.m exists"
else
    echo "❌ CreditPulseWidgetBridge.m missing"
fi

echo ""

# Check if Xcode project exists
echo "📱 Checking Xcode project:"
if [ -f "ios/CreditPulse.xcworkspace/contents.xcworkspacedata" ]; then
    echo "✅ Xcode workspace exists"
else
    echo "❌ Xcode workspace missing"
fi

echo ""
echo "🎯 Next steps:"
echo "1. Open ios/CreditPulse.xcworkspace in Xcode"
echo "2. Add Widget Extension target named 'CreditPulseWidget'"
echo "3. Replace generated files with our custom files"
echo "4. Add App Groups capability to both targets"
echo "5. Build and run the app"
echo "6. Add widget to home screen"
