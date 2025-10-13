import Foundation
import WidgetKit

@objc(CreditPulseWidgetBridge)
class CreditPulseWidgetBridge: NSObject {
  
  @objc
  static func requiresMainQueueSetup() -> Bool {
    return false
  }
  
  @objc
  func updateWidgetData(_ data: [String: Any], resolver: @escaping RCTPromiseResolveBlock, rejecter: @escaping RCTPromiseRejectBlock) {
    DispatchQueue.main.async {
      // Store data in UserDefaults with App Group
      if let userDefaults = UserDefaults(suiteName: "group.com.francisco.CreditPulse") {
        userDefaults.set(data, forKey: "widgetData")
        userDefaults.synchronize()
        
        // Reload widget timeline
        WidgetCenter.shared.reloadAllTimelines()
        
        resolver(nil)
      } else {
        rejecter("WIDGET_ERROR", "Failed to access App Group UserDefaults", nil)
      }
    }
  }
  
  @objc
  func reloadWidget(_ resolver: @escaping RCTPromiseResolveBlock, rejecter: @escaping RCTPromiseRejectBlock) {
    DispatchQueue.main.async {
      WidgetCenter.shared.reloadAllTimelines()
      resolver(nil)
    }
  }
}