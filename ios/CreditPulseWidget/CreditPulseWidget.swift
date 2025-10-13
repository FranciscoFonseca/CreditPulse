import WidgetKit
import SwiftUI

struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> SimpleEntry {
        SimpleEntry(
            date: Date(),
            totalBalance: 2450.00,
            availableCredit: 7550.00,
            nextPaymentDate: "Dec 15, 2024",
            nextPaymentAmount: 125.00,
            creditUtilization: 24.5
        )
    }

    func getSnapshot(in context: Context, completion: @escaping (SimpleEntry) -> ()) {
        let entry = SimpleEntry(
            date: Date(),
            totalBalance: 2450.00,
            availableCredit: 7550.00,
            nextPaymentDate: "Dec 15, 2024",
            nextPaymentAmount: 125.00,
            creditUtilization: 24.5
        )
        completion(entry)
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> ()) {
        var entries: [SimpleEntry] = []
        
        // Get data from UserDefaults
        let userDefaults = UserDefaults(suiteName: "group.com.francisco.CreditPulse")
        let widgetData = userDefaults?.dictionary(forKey: "widgetData")
        
        let currentDate = Date()
        let entry = SimpleEntry(
            date: currentDate,
            totalBalance: widgetData?["totalBalance"] as? Double ?? 2450.00,
            availableCredit: widgetData?["availableCredit"] as? Double ?? 7550.00,
            nextPaymentDate: widgetData?["nextPaymentDate"] as? String ?? "Dec 15, 2024",
            nextPaymentAmount: widgetData?["nextPaymentAmount"] as? Double ?? 125.00,
            creditUtilization: widgetData?["creditUtilization"] as? Double ?? 24.5
        )
        entries.append(entry)
        
        // Create timeline that refreshes every hour
        let nextUpdate = Calendar.current.date(byAdding: .hour, value: 1, to: currentDate)!
        let timeline = Timeline(entries: entries, policy: .after(nextUpdate))
        completion(timeline)
    }
}

struct SimpleEntry: TimelineEntry {
    let date: Date
    let totalBalance: Double
    let availableCredit: Double
    let nextPaymentDate: String
    let nextPaymentAmount: Double
    let creditUtilization: Double
}

struct CreditPulseWidgetEntryView : View {
    var entry: Provider.Entry
    @Environment(\.widgetFamily) var family

    var body: some View {
        Group {
            switch family {
            case .systemSmall:
                SmallWidgetView(entry: entry)
            case .systemMedium:
                MediumWidgetView(entry: entry)
            default:
                SmallWidgetView(entry: entry)
            }
        }
        // Give the content a little breathing room while keeping full-bleed background
        .padding(.vertical, 8)
        .containerBackground(for: .widget) {
            LinearGradient(
                gradient: Gradient(colors: [Color.blue, Color.purple]),
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
        }
    }
}

struct SmallWidgetView: View {
    let entry: SimpleEntry
    
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Text("CreditPulse")
                    .font(.caption)
                    .fontWeight(.bold)
                    .foregroundColor(.white)
                Spacer()
                Text("💳")
                    .font(.title2)
            }
            
            VStack(alignment: .leading, spacing: 4) {
                Text("Balance")
                    .font(.caption2)
                    .foregroundColor(.white.opacity(0.7))
                Text("$\(String(format: "%.2f", entry.totalBalance))")
                    .font(.headline)
                    .fontWeight(.bold)
                    .foregroundColor(.white)
            }
            
            VStack(alignment: .leading, spacing: 4) {
                Text("Available")
                    .font(.caption2)
                    .foregroundColor(.white.opacity(0.7))
                Text("$\(String(format: "%.2f", entry.availableCredit))")
                    .font(.subheadline)
                    .fontWeight(.semibold)
                    .foregroundColor(.green)
            }
            
            Spacer()
        }
        .padding(12)
    }
}

struct MediumWidgetView: View {
    let entry: SimpleEntry
    
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("CreditPulse")
                    .font(.headline)
                    .fontWeight(.bold)
                    .foregroundColor(.white)
                Spacer()
                Text("💳")
                    .font(.title)
            }
            
            HStack(spacing: 20) {
                VStack(alignment: .leading, spacing: 4) {
                    Text("Current Balance")
                        .font(.caption)
                        .foregroundColor(.white.opacity(0.7))
                    Text("$\(String(format: "%.2f", entry.totalBalance))")
                        .font(.title2)
                        .fontWeight(.bold)
                        .foregroundColor(.white)
                }
                
                VStack(alignment: .leading, spacing: 4) {
                    Text("Available Credit")
                        .font(.caption)
                        .foregroundColor(.white.opacity(0.7))
                    Text("$\(String(format: "%.2f", entry.availableCredit))")
                        .font(.title3)
                        .fontWeight(.semibold)
                        .foregroundColor(.green)
                }
            }
            
            HStack {
                VStack(alignment: .leading, spacing: 4) {
                    Text("Next Payment")
                        .font(.caption)
                        .foregroundColor(.white.opacity(0.7))
                    Text(entry.nextPaymentDate)
                        .font(.subheadline)
                        .fontWeight(.medium)
                        .foregroundColor(.white)
                    Text("$\(String(format: "%.2f", entry.nextPaymentAmount))")
                        .font(.headline)
                        .fontWeight(.bold)
                        .foregroundColor(.orange)
                }
                
                Spacer()
                
                VStack(alignment: .trailing, spacing: 4) {
                    Text("Utilization")
                        .font(.caption)
                        .foregroundColor(.white.opacity(0.7))
                    Text("\(String(format: "%.1f", entry.creditUtilization))%")
                        .font(.headline)
                        .fontWeight(.bold)
                        .foregroundColor(.yellow)
                }
            }
        }
        .padding(16)
    }
}

struct CreditPulseWidget: Widget {
    let kind: String = "CreditPulseWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Provider()) { entry in
            CreditPulseWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("CreditPulse")
        .description("Track your credit balance and payments")
        .supportedFamilies([.systemSmall, .systemMedium])
        .contentMarginsDisabled()
    }
}

struct CreditPulseWidget_Previews: PreviewProvider {
    static var previews: some View {
        CreditPulseWidgetEntryView(entry: SimpleEntry(
            date: Date(),
            totalBalance: 2450.00,
            availableCredit: 7550.00,
            nextPaymentDate: "Dec 15, 2024",
            nextPaymentAmount: 125.00,
            creditUtilization: 24.5
        ))
        .previewContext(WidgetPreviewContext(family: .systemSmall))
        
        CreditPulseWidgetEntryView(entry: SimpleEntry(
            date: Date(),
            totalBalance: 2450.00,
            availableCredit: 7550.00,
            nextPaymentDate: "Dec 15, 2024",
            nextPaymentAmount: 125.00,
            creditUtilization: 24.5
        ))
        .previewContext(WidgetPreviewContext(family: .systemMedium))
    }
}