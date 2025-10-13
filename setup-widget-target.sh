#!/bin/bash

echo "🍎 Setting up CreditPulse iOS Widget Target"
echo "=========================================="

# Check if Xcode is installed
if ! command -v xcodebuild &> /dev/null; then
    echo "❌ Xcode is not installed or not in PATH"
    exit 1
fi

echo "✅ Xcode found"

# Navigate to iOS directory
cd ios

echo "📱 Opening Xcode workspace..."
open CreditPulse.xcworkspace

echo ""
echo "🔧 Manual Setup Required in Xcode:"
echo "=================================="
echo ""
echo "1. In Xcode, select the CreditPulse project in the navigator"
echo "2. Click the '+' button at the bottom of the targets list"
echo "3. Choose 'Widget Extension'"
echo "4. Set the following:"
echo "   - Product Name: CreditPulseWidget"
echo "   - Bundle Identifier: com.francisco.CreditPulse.CreditPulseWidget"
echo "   - Language: Swift"
echo "   - Include Configuration Intent: No"
echo ""
echo "5. After creating the target:"
echo "   - Delete the generated Swift files"
echo "   - Copy our widget files to the target:"
echo "     - CreditPulseWidget.swift"
echo "     - CreditPulseWidgetBundle.swift"
echo ""
echo "6. Add App Groups capability:"
echo "   - Select the widget target"
echo "   - Go to 'Signing & Capabilities'"
echo "   - Click '+ Capability'"
echo "   - Add 'App Groups'"
echo "   - Add group: group.com.francisco.CreditPulse"
echo ""
echo "7. Update the main app target:"
echo "   - Select the main CreditPulse target"
echo "   - Add the same App Groups capability"
echo ""
echo "8. Build and run the widget target"
echo ""
echo "📋 Files to copy to widget target:"
echo "   - ios/CreditPulseWidget/CreditPulseWidget.swift"
echo "   - ios/CreditPulseWidget/CreditPulseWidgetBundle.swift"
echo "   - ios/CreditPulseWidget/Info.plist"
echo "   - ios/CreditPulseWidget/CreditPulseWidgetExtension.entitlements"
echo ""
echo "🎯 After setup, you can test the widget by:"
echo "   1. Building the widget target in Xcode"
echo "   2. Running the main app"
echo "   3. Long-pressing on the home screen"
echo "   4. Adding the CreditPulse widget"
echo ""
echo "✨ Widget setup script completed!"
