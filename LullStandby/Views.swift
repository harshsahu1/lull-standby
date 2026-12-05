import SwiftUI
import WebKit

/// The board sits on top; the tiles live underneath so their pages stay loaded and live.
struct RootView: View {
    @EnvironmentObject var model: AppModel
    @Environment(\.scenePhase) private var phase

    var body: some View {
        let scheme: ColorScheme = model.theme.isDark ? .dark : .light
        ZStack {
            TilesView()
                .environment(\.colorScheme, scheme)
            // Covers the tiles (which stay loaded underneath) until the board has painted.
            model.theme.bg
                .ignoresSafeArea()
                .opacity(model.screen == .board ? 1 : 0)
                .allowsHitTesting(false)
            WebContainer(webView: model.board.webView)
                .ignoresSafeArea()
                .opacity(model.screen == .board ? 1 : 0)
                .allowsHitTesting(model.screen == .board)
        }
        .background(model.theme.bg.ignoresSafeArea())
        .animation(.easeInOut(duration: 0.35), value: model.screen)
        .fullScreenCover(item: $model.pinPreset) { preset in
            PinBrowser(preset: preset)
                .environmentObject(model)
                .environment(\.colorScheme, scheme)
        }
        .onAppear {
            model.applyAwake()
            #if DEBUG
            // Simulator test hook: -LullLandscape YES turns the screen sideways.
            if UserDefaults.standard.bool(forKey: "LullLandscape"),
               let scene = UIApplication.shared.connectedScenes.first as? UIWindowScene {
                scene.requestGeometryUpdate(.iOS(interfaceOrientations: .landscapeRight)) { _ in }
            }
            #endif
        }
        .onChange(of: phase) { _, now in
            if now == .active { model.applyAwake() }
        }
    }
}

/// Hosts a long-lived WKWebView, so SwiftUI can move it between layouts without reloading it.
struct WebContainer: UIViewRepresentable {
    let webView: WKWebView

    func makeUIView(context: Context) -> UIView {
        let host = UIView()
        host.backgroundColor = .clear
        host.clipsToBounds = true
        attach(to: host)
        return host
    }

    func updateUIView(_ host: UIView, context: Context) {
        if webView.superview !== host { attach(to: host) }
    }

    private func attach(to host: UIView) {
        webView.removeFromSuperview()
        webView.frame = host.bounds
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        host.addSubview(webView)
    }
}

// MARK: - tiles

struct TilesView: View {
    @EnvironmentObject var model: AppModel

    var body: some View {
        VStack(spacing: 0) {
            TopBar()
            GeometryReader { geo in
                let focusIndex = model.tiles.firstIndex { $0.id == model.focused }
                let rects = TileLayout.rects(count: model.tiles.count, focus: focusIndex, size: geo.size)
                ZStack(alignment: .topLeading) {
                    ForEach(Array(model.tiles.enumerated()), id: \.element.id) { i, tile in
                        TileCard(tile: tile, web: model.web(for: tile))
                            .frame(width: rects[i].width, height: rects[i].height)
                            .offset(x: rects[i].minX, y: rects[i].minY)
                            .zIndex(i == focusIndex ? 1 : 0)
                    }
                    if model.tiles.isEmpty {
                        EmptyTiles().frame(width: geo.size.width, height: geo.size.height)
                    }
                }
                .frame(width: geo.size.width, height: geo.size.height, alignment: .topLeading)
                .animation(.spring(response: 0.45, dampingFraction: 0.9), value: model.focused)
                .animation(.spring(response: 0.45, dampingFraction: 0.9), value: model.tiles.map(\.id))
            }
            .padding(.horizontal, 12)
            .padding(.bottom, 12)
        }
        .foregroundStyle(model.theme.text)
        .background(model.theme.bg.ignoresSafeArea())
    }
}

/// One tile fills the space, or up to four share it. Tiles that are not shown stay behind
/// the one in front, still loaded.
enum TileLayout {
    static let gap: CGFloat = 10

    static func rects(count: Int, focus: Int?, size: CGSize) -> [CGRect] {
        guard count > 0 else { return [] }
        let full = CGRect(origin: .zero, size: size)
        if focus != nil || count == 1 { return Array(repeating: full, count: count) }
        let w = size.width, h = size.height, g = gap, wide = w >= h
        let halfW = (w - g) / 2, halfH = (h - g) / 2
        switch count {
        case 2:
            return wide
                ? [CGRect(x: 0, y: 0, width: halfW, height: h), CGRect(x: halfW + g, y: 0, width: halfW, height: h)]
                : [CGRect(x: 0, y: 0, width: w, height: halfH), CGRect(x: 0, y: halfH + g, width: w, height: halfH)]
        case 3:
            return wide
                ? [CGRect(x: 0, y: 0, width: halfW, height: h),
                   CGRect(x: halfW + g, y: 0, width: halfW, height: halfH),
                   CGRect(x: halfW + g, y: halfH + g, width: halfW, height: halfH)]
                : [CGRect(x: 0, y: 0, width: w, height: halfH),
                   CGRect(x: 0, y: halfH + g, width: halfW, height: halfH),
                   CGRect(x: halfW + g, y: halfH + g, width: halfW, height: halfH)]
        default:
            return (0..<count).map { i in
                CGRect(x: CGFloat(i % 2) * (halfW + g), y: CGFloat((i / 2) % 2) * (halfH + g), width: halfW, height: halfH)
            }
        }
    }
}

struct TopBar: View {
    @EnvironmentObject var model: AppModel

    var body: some View {
        let full = model.tiles.count >= model.maxTiles
        HStack(spacing: 6) {
            Button { model.showBoard() } label: {
                Label("Board", systemImage: "chevron.backward")
                    .font(.system(size: 15, weight: .semibold))
                    .padding(.horizontal, 10).frame(height: 40).contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 6) {
                    if model.tiles.count > 1 {
                        Chip(title: "All", on: model.focused == nil) { model.focused = nil }
                        ForEach(model.tiles) { tile in
                            Chip(title: tile.title, on: model.focused == tile.id) { model.open(tile.id) }
                        }
                    }
                }
                .padding(.horizontal, 4)
            }
            .frame(height: 40)
            Button { model.pinPreset = .code } label: {
                Label("Pin", systemImage: "plus")
                    .font(.system(size: 15, weight: .semibold))
                    .padding(.horizontal, 10).frame(height: 40).contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .disabled(full)
            .opacity(full ? 0.35 : 1)
            .accessibilityLabel(full ? "Pin a page (\(model.maxTiles) of \(model.maxTiles) pinned)" : "Pin a page")
        }
        .padding(.horizontal, 8)
        .frame(height: 58)
    }
}

struct Chip: View {
    @EnvironmentObject var model: AppModel
    let title: String
    let on: Bool
    let action: () -> Void

    var body: some View {
        let theme = model.theme
        Button(action: action) {
            Text(title)
                .font(.system(size: 13, weight: on ? .semibold : .regular))
                .lineLimit(1)
                .frame(maxWidth: 180)
                .fixedSize(horizontal: true, vertical: false)
                .padding(.horizontal, 12)
                .frame(height: 32)
                .background(on ? theme.panel : Color.clear, in: Capsule())
                .overlay(Capsule().strokeBorder(theme.line, lineWidth: 1))
                .contentShape(Capsule())
        }
        .buttonStyle(.plain)
        .foregroundStyle(on ? theme.text : theme.muted)
        .accessibilityAddTraits(on ? .isSelected : [])
    }
}

struct TileCard: View {
    @EnvironmentObject var model: AppModel
    let tile: Tile
    @ObservedObject var web: TileWeb

    var body: some View {
        let theme = model.theme
        let isFocused = model.focused == tile.id
        VStack(spacing: 0) {
            HStack(spacing: 2) {
                Circle()
                    .fill(web.loading ? theme.acc : theme.muted.opacity(0.45))
                    .frame(width: 7, height: 7)
                    .padding(.trailing, 8)
                VStack(alignment: .leading, spacing: 1) {
                    Text(tile.title).font(.system(size: 14, weight: .semibold)).lineLimit(1)
                    Text(tile.host).font(.system(size: 11)).foregroundStyle(theme.muted).lineLimit(1)
                }
                Spacer(minLength: 6)
                IconButton(icon: "chevron.backward", label: "Back") { web.webView.goBack() }
                    .disabled(!web.canGoBack)
                IconButton(icon: "arrow.clockwise", label: "Reload") { web.reload() }
                IconButton(icon: isFocused ? "rectangle.grid.2x2" : "arrow.up.left.and.arrow.down.right",
                           label: isFocused ? "Show all tiles" : "Fill the screen") {
                    if isFocused { model.focused = nil } else { model.open(tile.id) }
                }
                Menu {
                    Button("Back to the pinned page", systemImage: "house") { web.goHome() }
                    Button("Open a copied link here", systemImage: "doc.on.clipboard") {
                        if let text = UIPasteboard.general.string { web.openLink(text) }
                    }
                    Button("Pin the page shown now", systemImage: "pin") { model.repin(tile.id) }
                    Button("Open in Safari", systemImage: "safari") { UIApplication.shared.open(web.webView.url ?? tile.url) }
                    Divider()
                    Button("Unpin", systemImage: "pin.slash", role: .destructive) { model.unpin(tile.id) }
                } label: {
                    Image(systemName: "ellipsis")
                        .font(.system(size: 15, weight: .semibold))
                        .frame(width: 40, height: 40)
                        .contentShape(Rectangle())
                }
                .foregroundStyle(theme.text.opacity(0.85))
                .accessibilityLabel("More for \(tile.title)")
            }
            .padding(.leading, 14)
            .padding(.trailing, 4)
            .frame(height: 50)
            Rectangle().fill(theme.line).frame(height: 1)
            if web.onPasskeySignIn {
                SignInBanner { web.load(ClaudeSignIn.url) }
            }
            WebContainer(webView: web.webView)
        }
        .background(theme.panel)
        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
        .overlay(RoundedRectangle(cornerRadius: 14, style: .continuous).strokeBorder(theme.line, lineWidth: 1))
    }
}

struct IconButton: View {
    @EnvironmentObject var model: AppModel
    @Environment(\.isEnabled) private var enabled
    let icon: String
    let label: String
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Image(systemName: icon)
                .font(.system(size: 15, weight: .semibold))
                .frame(width: 40, height: 40)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .foregroundStyle(model.theme.text.opacity(enabled ? 0.85 : 0.3))
        .accessibilityLabel(label)
    }
}

struct EmptyTiles: View {
    @EnvironmentObject var model: AppModel

    var body: some View {
        let theme = model.theme
        VStack(spacing: 14) {
            Image(systemName: "rectangle.grid.2x2")
                .font(.system(size: 34, weight: .light))
                .foregroundStyle(theme.muted)
            Text("Nothing pinned yet")
                .font(.system(size: 22, weight: .semibold))
            Text("Open a Claude session and pin it. It stays here as a live tile you can read, reply to and approve from. You can pin up to \(model.maxTiles).")
                .font(.system(size: 15))
                .foregroundStyle(theme.muted)
                .multilineTextAlignment(.center)
                .frame(maxWidth: 440)
            Button("Pin a Claude session") { model.pinPreset = .code }
                .buttonStyle(.borderedProminent)
                .tint(theme.acc)
                .foregroundStyle(theme.onAcc)
                .padding(.top, 6)
        }
        .padding(24)
    }
}

// MARK: - pin browser

/// A small browser: open the page you want, then pin it.
struct PinBrowser: View {
    @EnvironmentObject var model: AppModel
    @StateObject private var web: BrowserWeb
    @State private var address = ""
    @FocusState private var editing: Bool

    init(preset: PinPreset) {
        _web = StateObject(wrappedValue: BrowserWeb(url: preset.url))
    }

    var body: some View {
        let theme = model.theme
        let full = model.tiles.count >= model.maxTiles
        VStack(spacing: 0) {
            HStack(spacing: 8) {
                Button("Cancel") { model.pinPreset = nil }
                    .buttonStyle(.plain)
                    .font(.system(size: 15, weight: .semibold))
                    .padding(.horizontal, 6)
                    .frame(height: 40)
                IconButton(icon: "chevron.backward", label: "Back") { web.webView.goBack() }
                    .disabled(!web.canGoBack)
                TextField("Address", text: $address)
                    .textFieldStyle(.plain)
                    .font(.system(size: 15))
                    .keyboardType(.URL)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
                    .submitLabel(.go)
                    .focused($editing)
                    .onSubmit { web.go(address) }
                    .padding(.horizontal, 12)
                    .frame(height: 38)
                    .background(theme.bg, in: RoundedRectangle(cornerRadius: 10, style: .continuous))
                    .overlay(RoundedRectangle(cornerRadius: 10, style: .continuous).strokeBorder(theme.line, lineWidth: 1))
                // For the sign-in link Claude emails: copy it in Mail, then paste it here.
                PasteButton(payloadType: String.self) { strings in
                    guard let text = strings.first else { return }
                    Task { @MainActor in
                        if !web.openLink(text) { address = text }
                    }
                }
                .labelStyle(.titleAndIcon)
                .buttonBorderShape(.capsule)
                .tint(theme.muted)
                Button {
                    if let url = web.url { model.pin(url: url, title: web.title) }
                } label: {
                    Label("Pin this page", systemImage: "pin.fill").font(.system(size: 15, weight: .semibold))
                }
                .buttonStyle(.borderedProminent)
                .tint(theme.acc)
                .foregroundStyle(theme.onAcc)
                .disabled(full || web.url == nil)
            }
            .padding(.horizontal, 14)
            .padding(.top, 12)
            .padding(.bottom, 8)
            HStack(spacing: 8) {
                ForEach(PinPreset.allCases) { preset in
                    Chip(title: preset.label, on: false) { web.load(preset.url) }
                }
                Spacer(minLength: 12)
                Text(hint(full: full))
                    .font(.system(size: 13))
                    .foregroundStyle(theme.muted)
                    .multilineTextAlignment(.trailing)
                    .lineLimit(3)
            }
            .padding(.horizontal, 14)
            .padding(.bottom, 10)
            Rectangle().fill(theme.line).frame(height: 1)
            if web.onPasskeySignIn {
                SignInBanner { web.load(ClaudeSignIn.url) }
            }
            WebContainer(webView: web.webView)
        }
        .foregroundStyle(theme.text)
        .background(theme.panel.ignoresSafeArea())
        .statusBarHidden(true)
        .persistentSystemOverlays(.hidden)
        .onReceive(web.$url) { url in
            if !editing, let url { address = url.absoluteString }
        }
        .onDisappear { web.tearDown() }
    }

    private func hint(full: Bool) -> String {
        if full { return "\(model.maxTiles) of \(model.maxTiles) pinned. Unpin a tile first." }
        if let url = web.url, url.host?.hasSuffix("claude.ai") == true, url.path.contains("login") {
            return "Use Continue with email and type the code Claude sends you. If the email has a link instead, long-press it, tap Copy Link, then tap Paste here."
        }
        return "Open the session you want, then tap Pin this page."
    }
}

enum ClaudeSignIn {
    static let url = URL(string: "https://claude.ai/login")!
}

/// Shown on Google and Apple sign-in pages, where passkeys can't work inside an app.
struct SignInBanner: View {
    @EnvironmentObject var model: AppModel
    let useEmail: () -> Void

    var body: some View {
        let theme = model.theme
        HStack(alignment: .center, spacing: 14) {
            Image(systemName: "key.slash")
                .font(.system(size: 20, weight: .semibold))
                .foregroundStyle(theme.acc)
            VStack(alignment: .leading, spacing: 3) {
                Text("Passkeys only work in Safari")
                    .font(.system(size: 15, weight: .semibold))
                Text("So Google and Apple sign-in can't finish inside Lull. Sign in to Claude with the same email address instead; Claude emails you a sign-in code or link.")
                    .font(.system(size: 13))
                    .foregroundStyle(theme.muted)
                    .fixedSize(horizontal: false, vertical: true)
            }
            Spacer(minLength: 8)
            Button("Use email", action: useEmail)
                .buttonStyle(.borderedProminent)
                .tint(theme.acc)
                .foregroundStyle(theme.onAcc)
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 12)
        .background(theme.bg)
        .overlay(alignment: .bottom) { Rectangle().fill(theme.line).frame(height: 1) }
    }
}
