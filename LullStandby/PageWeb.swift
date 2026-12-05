import UIKit
import WebKit

/// One live web page: a pinned tile, or the browser used to pick a page to pin.
/// All pages share the default website data store, so you sign in to claude.ai once.
@MainActor
class PageWeb: NSObject, ObservableObject, WKNavigationDelegate, WKUIDelegate {
    let webView: WKWebView
    @Published private(set) var title = ""
    @Published private(set) var url: URL?
    @Published private(set) var loading = false
    @Published private(set) var canGoBack = false
    /// The page "Back to the pinned page" returns to.
    var home: URL
    var onTitle: ((String) -> Void)?
    private var observations: [NSKeyValueObservation] = []

    /// Pages that open a new window: false opens other sites in Safari, true keeps them here.
    var keepsNewWindows: Bool { false }

    /// Google and Apple sign-in pages. Inside an app they can't use passkeys, which iPadOS
    /// keeps for Safari, so the app suggests Claude's email sign-in instead.
    static let passkeySignInHosts: Set<String> = ["accounts.google.com", "appleid.apple.com", "idmsa.apple.com"]
    var onPasskeySignIn: Bool {
        guard let host = url?.host?.lowercased() else { return false }
        return PageWeb.passkeySignInHosts.contains(host)
    }

    init(url: URL) {
        home = url
        webView = WKWebView(frame: .zero, configuration: PageWeb.configuration())
        super.init()
        webView.navigationDelegate = self
        webView.uiDelegate = self
        webView.allowsBackForwardNavigationGestures = true
        #if DEBUG
        webView.isInspectable = true
        #endif
        // WKWebView posts these changes on the main thread.
        observations = [
            webView.observe(\.title, options: [.new]) { [weak self] web, _ in
                MainActor.assumeIsolated { self?.titleChanged(web.title ?? "") }
            },
            webView.observe(\.url, options: [.new]) { [weak self] web, _ in
                MainActor.assumeIsolated { self?.url = web.url }
            },
            webView.observe(\.isLoading, options: [.new]) { [weak self] web, _ in
                MainActor.assumeIsolated { self?.loading = web.isLoading }
            },
            webView.observe(\.canGoBack, options: [.new]) { [weak self] web, _ in
                MainActor.assumeIsolated { self?.canGoBack = web.canGoBack }
            }
        ]
        webView.load(URLRequest(url: url))
    }

    static func configuration() -> WKWebViewConfiguration {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        // Sites get the same browser name Safari sends, so they serve their normal pages.
        config.applicationNameForUserAgent = "Version/26.0 Safari/605.1.15"
        return config
    }

    private func titleChanged(_ newTitle: String) {
        title = newTitle
        onTitle?(newTitle)
    }

    func load(_ target: URL) { webView.load(URLRequest(url: target)) }

    /// Loads a link copied elsewhere, such as the sign-in link Claude emails you.
    @discardableResult
    func openLink(_ text: String) -> Bool {
        let s = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard let target = URL(string: s), let scheme = target.scheme?.lowercased(), scheme == "https" || scheme == "http" else { return false }
        load(target)
        return true
    }

    /// Loads what was typed in the address field.
    func go(_ text: String) {
        let s = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !s.isEmpty, !s.contains(" ") else { return }
        if let target = URL(string: s.contains("://") ? s : "https://" + s) { load(target) }
    }

    func goHome() { load(home) }

    func reload() {
        if webView.url == nil { goHome() } else { webView.reload() }
    }

    func tearDown() {
        observations.removeAll()
        webView.stopLoading()
        webView.navigationDelegate = nil
        webView.uiDelegate = nil
        webView.removeFromSuperview()
    }

    // MARK: navigation

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping @MainActor @Sendable (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url, let scheme = url.scheme?.lowercased() else { decisionHandler(.allow); return }
        if ["http", "https", "about", "blob", "data"].contains(scheme) { decisionHandler(.allow); return }
        UIApplication.shared.open(url)   // spotify:, mailto: and other app links
        decisionHandler(.cancel)
    }

    /// Links that open a new window: the same site stays in this page, other sites open in Safari.
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        guard let url = navigationAction.request.url else { return nil }
        let signIn = PageWeb.passkeySignInHosts.contains(url.host?.lowercased() ?? "")
        if keepsNewWindows || signIn || Tile.hostLabel(url) == Tile.hostLabel(home) {
            webView.load(navigationAction.request)
        } else {
            UIApplication.shared.open(url)
        }
        return nil
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }
}

/// A pinned tile's page.
final class TileWeb: PageWeb {
    let id: String
    init(id: String, url: URL) {
        self.id = id
        super.init(url: url)
    }
}

/// The page inside the pin browser.
final class BrowserWeb: PageWeb {
    override var keepsNewWindows: Bool { true }
}
