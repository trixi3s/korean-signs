import Foundation

final class AppStorage {
    private let fileURL: URL
    private var values: [String: String]
    private static let progressKey = "korean-signs-interactive-design-v1"

    init(directory: URL? = nil) throws {
        let directory = directory ?? FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
            .appendingPathComponent("KoreanSigns", isDirectory: true)
        try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
        fileURL = directory.appendingPathComponent("learning-state.json")
        if FileManager.default.fileExists(atPath: fileURL.path) {
            values = try JSONDecoder().decode([String: String].self, from: Data(contentsOf: fileURL))
        } else {
            values = [:]
        }
    }

    func bootstrap(using template: String) throws -> String {
        let data = try JSONEncoder().encode(values)
        guard let snapshot = String(data: data, encoding: .utf8) else { throw StorageError.invalidRequest }
        return template.replacingOccurrences(of: "__NATIVE_STORAGE_SNAPSHOT__", with: snapshot)
    }

    func perform(_ input: String) -> String {
        do {
            guard let data = input.data(using: .utf8),
                  let request = try JSONSerialization.jsonObject(with: data) as? [String: Any],
                  let operation = request["operation"] as? String else { throw StorageError.invalidRequest }
            var next = values
            switch operation {
            case "set":
                guard let key = request["key"] as? String, key == Self.progressKey,
                      let value = request["value"] as? String else { throw StorageError.invalidRequest }
                next[key] = value
            case "remove":
                guard let key = request["key"] as? String, key == Self.progressKey else { throw StorageError.invalidRequest }
                next.removeValue(forKey: key)
            case "clear":
                next = [:]
            default:
                throw StorageError.invalidRequest
            }
            try JSONEncoder().encode(next).write(to: fileURL, options: .atomic)
            values = next
            return "{\"ok\":true}"
        } catch {
            return "{\"ok\":false,\"error\":\"Your progress could not be saved. Please try again.\"}"
        }
    }

    private enum StorageError: Error { case invalidRequest }
}
