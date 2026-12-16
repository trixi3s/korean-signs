import UIKit
import WebKit

final class WebViewController: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    private var webView: WKWebView?
    private var storage: AppStorage?
    private var contentRoot: URL?
    private var photoScreen = false
    private let background = UIColor(red: 250 / 255, green: 248 / 255, blue: 245 / 255, alpha: 1)

    override var preferredStatusBarStyle: UIStatusBarStyle { photoScreen ? .lightContent : .darkContent }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .portrait }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = background
        loadApplication()
    }

    private func loadApplication() {
        do {
            guard let root = Bundle.main.resourceURL?.appendingPathComponent("Web", isDirectory: true),
                  let bridgeURL = Bundle.main.url(forResource: "StorageBridge", withExtension: "js") else {
                throw CocoaError(.fileNoSuchFile)
            }
            let storage = try AppStorage()
            let template = try String(contentsOf: bridgeURL, encoding: .utf8)
            let controller = WKUserContentController()
            controller.addUserScript(WKUserScript(source: try storage.bootstrap(using: template), injectionTime: .atDocumentStart, forMainFrameOnly: true))
            controller.add(WeakMessageHandler(self), name: "device")
            let configuration = WKWebViewConfiguration()
            configuration.websiteDataStore = .default()
            configuration.userContentController = controller
            configuration.allowsInlineMediaPlayback = true
            configuration.mediaTypesRequiringUserActionForPlayback = []
            let webView = WKWebView(frame: .zero, configuration: configuration)
            webView.translatesAutoresizingMaskIntoConstraints = false
            webView.navigationDelegate = self
            webView.uiDelegate = self
            webView.isOpaque = false
            webView.backgroundColor = background
            webView.scrollView.backgroundColor = background
            webView.scrollView.contentInsetAdjustmentBehavior = .never
            webView.scrollView.bounces = false
            webView.allowsBackForwardNavigationGestures = false
            view.addSubview(webView)
            NSLayoutConstraint.activate([
                webView.topAnchor.constraint(equalTo: view.topAnchor),
                webView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
                webView.trailingAnchor.constraint(equalTo: view.trailingAnchor),
                webView.bottomAnchor.constraint(equalTo: view.bottomAnchor)
            ])
            self.storage = storage
            self.contentRoot = root
            self.webView = webView
            webView.loadFileURL(root.appendingPathComponent("index.html"), allowingReadAccessTo: root)
        } catch {
            showLoadError()
        }
    }

    private func isBundled(_ url: URL?) -> Bool {
        guard let url, url.isFileURL, let root = contentRoot else { return false }
        return url.resolvingSymlinksInPath().path.hasPrefix(root.resolvingSymlinksInPath().path + "/")
    }

    func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String,
                 defaultText: String?, initiatedByFrame frame: WKFrameInfo,
                 completionHandler: @escaping (String?) -> Void) {
        guard prompt == "__KOREAN_SIGNS_STORAGE__", frame.isMainFrame, isBundled(frame.request.url),
              let input = defaultText, let storage else {
            completionHandler(nil)
            return
        }
        completionHandler(storage.perform(input))
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, isBundled(message.frameInfo.request.url),
              let body = message.body as? [String: Any], let type = body["type"] as? String else { return }
        switch type {
        case "haptic":
            UIImpactFeedbackGenerator(style: .light).impactOccurred()
        case "appearance":
            photoScreen = body["study"] as? Bool ?? false
            setNeedsStatusBarAppearanceUpdate()
        case "export":
            guard let id = body["id"] as? String else { return }
            guard let text = body["text"] as? String,
                  body["filename"] as? String == "korean-signs-research-log.json" else {
                completeExport(id, outcome: "failed")
                return
            }
            exportLog(text, id: id)
        default:
            break
        }
    }

    private func exportLog(_ text: String, id: String) {
        let directory = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
        do {
            try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
            let file = directory.appendingPathComponent("korean-signs-research-log.json")
            try Data(text.utf8).write(to: file, options: .atomic)
            let sheet = UIActivityViewController(activityItems: [file], applicationActivities: nil)
            sheet.popoverPresentationController?.sourceView = view
            sheet.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
            sheet.completionWithItemsHandler = { [weak self] _, completed, _, error in
                try? FileManager.default.removeItem(at: directory)
                DispatchQueue.main.async {
                    self?.completeExport(id, outcome: error != nil ? "failed" : completed ? "saved" : "cancelled")
                }
            }
            present(sheet, animated: true)
        } catch {
            try? FileManager.default.removeItem(at: directory)
            completeExport(id, outcome: "failed")
        }
    }

    private func completeExport(_ id: String, outcome: String) {
        guard let data = try? JSONSerialization.data(withJSONObject: [id, outcome]),
              let arguments = String(data: data, encoding: .utf8) else { return }
        webView?.evaluateJavaScript("window.KoreanSignsNative.complete(...\(arguments))", completionHandler: nil)
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url else { decisionHandler(.cancel); return }
        if isBundled(url) { decisionHandler(.allow); return }
        decisionHandler(.cancel)
        openExternal(url)
    }

    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = navigationAction.request.url { openExternal(url) }
        return nil
    }

    private func openExternal(_ url: URL) {
        guard ["https", "http"].contains(url.scheme?.lowercased() ?? "") else { return }
        UIApplication.shared.open(url)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        reloadContent()
    }

    private func reloadContent() {
        // Recreate the bootstrap snapshot so a process restart loads the latest saved record.
        webView?.removeFromSuperview()
        webView = nil
        loadApplication()
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        if (error as NSError).code != NSURLErrorCancelled { showLoadError() }
    }

    private func showLoadError() {
        DispatchQueue.main.async { [weak self] in
            guard let self, self.presentedViewController == nil else { return }
            let alert = UIAlertController(title: "Unable to open Korean signs", message: "Your saved progress has been kept. Please try reopening the app.", preferredStyle: .alert)
            alert.addAction(UIAlertAction(title: "Retry", style: .default) { [weak self] _ in self?.reloadContent() })
            self.present(alert, animated: true)
        }
    }
}

private final class WeakMessageHandler: NSObject, WKScriptMessageHandler {
    private weak var target: WKScriptMessageHandler?
    init(_ target: WKScriptMessageHandler) { self.target = target }
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        target?.userContentController(userContentController, didReceive: message)
    }
}
