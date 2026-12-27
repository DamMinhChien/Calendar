import Foundation

/// Chuỗi theo ngôn ngữ máy (vi mặc định, en); tham số điền vào %1$@, %2$@.
func tr(_ key: String, _ args: Any...) -> String {
    let text = NSLocalizedString(key, comment: "")
    return args.isEmpty ? text : String(format: text, arguments: args.map { "\($0)" as NSString })
}
