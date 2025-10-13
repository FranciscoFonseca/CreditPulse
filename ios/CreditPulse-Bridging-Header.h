//
//  Use this file to import your target's public headers that you would like to expose to Swift.
//

#import <Foundation/Foundation.h>

// Define promise types for React Native 0.82
typedef void (^RCTPromiseResolveBlock)(id result);
typedef void (^RCTPromiseRejectBlock)(NSString *code, NSString *message, NSError *error);

// Define basic React Native types
@protocol RCTBridgeModule <NSObject>
@end

@protocol RCTBridge <NSObject>
@end

@interface NSObject (RCTBridgeModule)
@end