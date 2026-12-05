import UIKit
import WebKit

/// The board page (all five looks) running inside the app. It is the same page as the
/// claude.ai version; it notices the "lull" message handler and switches to pinned tiles.
@MainActor
final class BoardWeb: NSObject, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    let webView: WKWebView
    private weak var model: AppModel?
    private var ready = false

    init(model: AppModel) {
        self.model = model
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        webView = WKWebView(frame: .zero, configuration: config)
        super.init()
        webView.configuration.userContentController.add(WeakMessageHandler(self), name: "lull")
        #if DEBUG
        // Debug builds forward page errors to the Xcode console.
        let errors = "addEventListener('error', function (e) { try { webkit.messageHandlers.lull.postMessage({ type: 'log', msg: 'JS error: ' + e.message + ' at ' + e.lineno + ':' + e.colno }); } catch (_) {} });"
        webView.configuration.userContentController.addUserScript(WKUserScript(source: errors, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        #endif
        webView.navigationDelegate = self
        webView.uiDelegate = self
        webView.isOpaque = false
        webView.backgroundColor = .clear
        webView.scrollView.backgroundColor = .clear
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.scrollView.bounces = false
        #if DEBUG
        webView.isInspectable = true
        #endif
        load()
    }

    private func load() {
        guard let file = Bundle.main.url(forResource: "board", withExtension: "html") else { return }
        var url = file
        #if DEBUG
        // Simulator test hook: -LullLook horizon opens that look.
        if let look = UserDefaults.standard.string(forKey: "LullLook"), var parts = URLComponents(url: file, resolvingAgainstBaseURL: false) {
            parts.fragment = look
            url = parts.url ?? file
        }
        #endif
        webView.loadFileURL(url, allowingReadAccessTo: file.deletingLastPathComponent())
    }

    /// Sends state to window.lullNative.update() once the page has said it is ready.
    func send(_ state: [String: Any]) {
        guard ready,
              let data = try? JSONSerialization.data(withJSONObject: state),
              let json = String(data: data, encoding: .utf8) else { return }
        webView.evaluateJavaScript("window.lullNative && window.lullNative.update(\(json))", completionHandler: nil)
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any], let type = body["type"] as? String else { return }
        if type == "ready" { ready = true }
        model?.handle(type, body)
    }

    // Links on the board leave the app; Spotify links open the Spotify app.
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping @MainActor @Sendable (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url else { decisionHandler(.allow); return }
        if url.isFileURL || ["about", "blob", "data"].contains(url.scheme ?? "") { decisionHandler(.allow); return }
        model?.openExternal(url)
        decisionHandler(.cancel)
    }

    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = navigationAction.request.url { model?.openExternal(url) }
        return nil
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        ready = false
        load()
    }

    #if DEBUG
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        let probe = "[document.documentElement.dataset.look, innerWidth + 'x' + innerHeight, getComputedStyle(document.body).backgroundColor, document.getElementById('board').children.length, document.body.className].join(' | ')"
        webView.evaluateJavaScript(probe) { result, error in
            NSLog("[board] loaded: %@ %@ frame=%@", String(describing: result), String(describing: error), NSCoder.string(for: webView.frame))
        }
    }
    #endif
}

/// WKUserContentController holds its handlers strongly; this stops the board from leaking.
final class WeakMessageHandler: NSObject, WKScriptMessageHandler {
    private weak var target: WKScriptMessageHandler?
    init(_ target: WKScriptMessageHandler) { self.target = target }
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        target?.userContentController(controller, didReceive: message)
    }
}
