import SwiftUI
import UIKit

/// A page pinned to the board: a Claude session, the Spotify web player, or any site.
struct Tile: Codable, Identifiable, Equatable {
    var id: String
    var url: URL
    var title: String
    var pinnedAt: Date
    var lastViewed: Date?

    var host: String { Tile.hostLabel(url) }

    static func hostLabel(_ url: URL) -> String {
        let h = (url.host ?? "web").lowercased()
        if h == "claude.ai" || h.hasSuffix(".claude.ai") { return "claude.ai" }
        if h.hasSuffix("spotify.com") { return "spotify" }
        return h.hasPrefix("www.") ? String(h.dropFirst(4)) : h
    }
}

/// Where the pin browser starts. (Spotify's web player is not offered: on iPad it only
/// sends you to the Spotify app.)
enum PinPreset: String, CaseIterable, Identifiable {
    case code, chats

    var id: String { rawValue }

    var label: String {
        switch self {
        case .code: return "Claude Code"
        case .chats: return "Claude chats"
        }
    }

    var url: URL {
        switch self {
        case .code: return URL(string: "https://claude.ai/code")!
        case .chats: return URL(string: "https://claude.ai/recents")!
        }
    }

    static func from(_ name: String?) -> PinPreset { name == "chats" ? .chats : .code }
}

@MainActor
final class AppModel: ObservableObject {
    enum Screen { case board, tiles }

    @Published private(set) var tiles: [Tile] = []
    @Published var screen: Screen = .board { didSet { if screen != oldValue { pushToBoard() } } }
    /// The tile that fills the screen; nil shows every tile.
    @Published var focused: String?
    /// Non-nil while the pin browser is open.
    @Published var pinPreset: PinPreset?
    @Published private(set) var keepAwake: Bool
    @Published private(set) var theme = BoardTheme.fallback

    let maxTiles = 4
    private(set) lazy var board = BoardWeb(model: self)
    private var webs: [String: TileWeb] = [:]
    private let defaults = UserDefaults.standard

    init() {
        keepAwake = defaults.object(forKey: "keepAwake") as? Bool ?? true
        if let data = defaults.data(forKey: "tiles"), let saved = try? JSONDecoder().decode([Tile].self, from: data) {
            tiles = Array(saved.prefix(maxTiles))
        }
        #if DEBUG
        // Simulator test hooks: -LullSeedTiles YES pins two pages, -LullScreen tiles opens the tiles.
        if defaults.bool(forKey: "LullSeedTiles"), tiles.isEmpty {
            tiles = PinPreset.allCases.map { Tile(id: UUID().uuidString, url: $0.url, title: $0.label, pinnedAt: Date()) }
        }
        if let seed = defaults.string(forKey: "LullSeedURL"), let url = URL(string: seed), tiles.isEmpty {
            tiles = [Tile(id: UUID().uuidString, url: url, title: "Test page", pinnedAt: Date())]
        }
        if defaults.string(forKey: "LullScreen") == "tiles" { screen = .tiles }
        if defaults.bool(forKey: "LullFocusFirst") { focused = tiles.first?.id }
        if let preset = defaults.string(forKey: "LullPin") { pinPreset = PinPreset(rawValue: preset) }
        #endif
    }

    // MARK: tiles

    /// Each tile keeps one web view for its whole life, so switching layouts never reloads a page.
    func web(for tile: Tile) -> TileWeb {
        if let existing = webs[tile.id] { return existing }
        let web = TileWeb(id: tile.id, url: tile.url)
        let id = tile.id
        web.onTitle = { [weak self] title in self?.titleChanged(title, for: id) }
        webs[tile.id] = web
        return web
    }

    func pin(url: URL, title: String) {
        guard tiles.count < maxTiles else { return }
        let now = Date()
        let tile = Tile(id: UUID().uuidString, url: url, title: Self.cleanTitle(title, url: url, fallback: nil), pinnedAt: now, lastViewed: now)
        tiles.append(tile)
        saveTiles()
        pinPreset = nil
        focused = tile.id
        screen = .tiles
    }

    func unpin(_ id: String) {
        tiles.removeAll { $0.id == id }
        webs.removeValue(forKey: id)?.tearDown()
        if focused == id { focused = nil }
        saveTiles()
    }

    /// Makes the page a tile shows right now its pinned page.
    func repin(_ id: String) {
        guard let i = tiles.firstIndex(where: { $0.id == id }), let web = webs[id], let url = web.webView.url else { return }
        tiles[i].url = url
        tiles[i].title = Self.cleanTitle(web.webView.title ?? "", url: url, fallback: tiles[i].title)
        web.home = url
        saveTiles()
    }

    /// Shows the tiles, filling the screen with one tile when an id is given.
    func open(_ id: String?) {
        focused = id
        if let id, let i = tiles.firstIndex(where: { $0.id == id }) {
            tiles[i].lastViewed = Date()
            saveTiles()
        }
        screen = .tiles
    }

    func showBoard() { screen = .board }

    private func titleChanged(_ raw: String, for id: String) {
        guard let i = tiles.firstIndex(where: { $0.id == id }) else { return }
        let title = Self.cleanTitle(raw, url: tiles[i].url, fallback: tiles[i].title)
        if title != tiles[i].title {
            tiles[i].title = title
            saveTiles()
        }
    }

    /// Page titles without the site name; generic titles keep the name the tile already has.
    static func cleanTitle(_ raw: String, url: URL, fallback: String?) -> String {
        var title = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        let suffixes = [" | Claude.ai", " - Claude.ai", " · Claude.ai", " - Claude Code", " | Claude Code", " · Claude Code",
                        " - Claude", " | Claude", " · Claude", " – Claude", " | Spotify", " - Spotify"]
        for suffix in suffixes where title.hasSuffix(suffix) {
            title = String(title.dropLast(suffix.count))
            break
        }
        // Sign-in screens and the sites' home titles say nothing about the tile, so the tile keeps its name.
        let lower = title.lowercased()
        let generic: Set<String> = ["", "claude", "claude.ai", "claude code", "spotify", "loading…", "loading..."]
        let genericStarts = ["spotify - web player", "spotify – web player", "sign in", "log in", "login"]
        if generic.contains(lower) || genericStarts.contains(where: { lower.hasPrefix($0) }) {
            if let fallback, !fallback.isEmpty { return fallback }
            switch Tile.hostLabel(url) {
            case "spotify": return "Spotify"
            case "claude.ai": return url.path.hasPrefix("/code") ? "Claude Code" : "Claude"
            default: return title.isEmpty ? Tile.hostLabel(url) : String(title.prefix(80))
            }
        }
        return String(title.prefix(80))
    }

    private func saveTiles() {
        if let data = try? JSONEncoder().encode(tiles) { defaults.set(data, forKey: "tiles") }
        pushToBoard()
    }

    // MARK: screen

    func setAwake(_ on: Bool) {
        keepAwake = on
        defaults.set(on, forKey: "keepAwake")
        applyAwake()
        pushToBoard()
    }

    /// While Lull is open the iPad does not lock or dim.
    func applyAwake() { UIApplication.shared.isIdleTimerDisabled = keepAwake }

    // MARK: the board page

    func pushToBoard() {
        let list: [[String: Any]] = tiles.map { tile in
            ["id": tile.id, "title": tile.title, "url": tile.url.absoluteString, "host": tile.host,
             "pinnedAt": tile.pinnedAt.timeIntervalSince1970 * 1000,
             "lastViewed": (tile.lastViewed ?? tile.pinnedAt).timeIntervalSince1970 * 1000]
        }
        board.send(["tiles": list, "awake": keepAwake, "max": maxTiles, "visible": screen == .board])
    }

    /// Messages the board page sends with nat(type, data).
    func handle(_ type: String, _ body: [String: Any]) {
        #if DEBUG
        if type != "log" { NSLog("[board] message %@ %@", type, type == "theme" ? String(describing: body) : "") }
        #endif
        switch type {
        case "ready": pushToBoard()
        case "openTile": open(body["id"] as? String)
        case "openTiles": open(nil)
        case "addTile": pinPreset = PinPreset.from(body["preset"] as? String)
        case "awake": setAwake(body["on"] as? Bool ?? true)
        case "theme": if let next = BoardTheme(body) { theme = next }
        #if DEBUG
        case "log": NSLog("[board] %@", String(describing: body["msg"] ?? ""))
        #endif
        default: break
        }
    }

    /// Opens a link outside the app: in the app it belongs to when there is one, otherwise in Safari.
    func openExternal(_ url: URL) {
        if Tile.hostLabel(url) == "spotify" {
            openSpotify()
            return
        }
        UIApplication.shared.open(url, options: [.universalLinksOnly: true]) { opened in
            if !opened { UIApplication.shared.open(url) }
        }
    }

    /// Opens the Spotify app, or its App Store page when it isn't installed. Never Safari:
    /// Spotify's website won't play music on iPad.
    func openSpotify() {
        UIApplication.shared.open(URL(string: "spotify://")!) { opened in
            if !opened { UIApplication.shared.open(URL(string: "https://apps.apple.com/app/id324684580")!) }
        }
    }
}

/// The app's own screens take their colours from the board's current look.
struct BoardTheme: Equatable {
    var bg: Color
    var panel: Color
    var text: Color
    var muted: Color
    var line: Color
    var acc: Color
    /// Text colour that reads on top of `acc`.
    var onAcc: Color
    var isDark: Bool

    static let fallback = BoardTheme(bg: Color(white: 0.09), panel: Color(white: 0.13), text: Color(white: 0.92),
                                     muted: Color(white: 0.62), line: Color(white: 0.24),
                                     acc: Color(red: 0.55, green: 0.70, blue: 0.61), onAcc: Color(white: 0.08), isDark: true)
}

extension BoardTheme {
    init?(_ message: [String: Any]) {
        guard let bg = UIColor(css: message["bg"] as? String), let text = UIColor(css: message["text"] as? String) else { return nil }
        let panel = UIColor(css: message["panel"] as? String) ?? bg
        let muted = UIColor(css: message["muted"] as? String) ?? text.withAlphaComponent(0.65)
        let line = UIColor(css: message["line"] as? String) ?? text.withAlphaComponent(0.18)
        let acc = UIColor(css: message["acc"] as? String) ?? text
        self.init(bg: Color(uiColor: bg), panel: Color(uiColor: panel), text: Color(uiColor: text), muted: Color(uiColor: muted),
                  line: Color(uiColor: line), acc: Color(uiColor: acc),
                  onAcc: acc.luminance < 0.5 ? Color(white: 0.98) : Color(white: 0.08), isDark: bg.luminance < 0.45)
    }
}

extension UIColor {
    /// Reads #rgb, #rrggbb, #rrggbbaa and rgb()/rgba() values from CSS.
    convenience init?(css: String?) {
        guard var s = css?.trimmingCharacters(in: .whitespaces).lowercased(), !s.isEmpty else { return nil }
        if s.hasPrefix("#") {
            s.removeFirst()
            if s.count == 3 || s.count == 4 { s = s.map { "\($0)\($0)" }.joined() }
            guard s.count == 6 || s.count == 8, let v = UInt64(s, radix: 16) else { return nil }
            let has8 = s.count == 8
            let r = CGFloat((v >> (has8 ? 24 : 16)) & 0xff) / 255
            let g = CGFloat((v >> (has8 ? 16 : 8)) & 0xff) / 255
            let b = CGFloat((v >> (has8 ? 8 : 0)) & 0xff) / 255
            let a = has8 ? CGFloat(v & 0xff) / 255 : 1
            self.init(red: r, green: g, blue: b, alpha: a)
            return
        }
        if s.hasPrefix("rgb"), let open = s.firstIndex(of: "("), let close = s.lastIndex(of: ")"), open < close {
            let parts = s[s.index(after: open)..<close].split(whereSeparator: { ", /".contains($0) }).compactMap { Double($0) }
            guard parts.count >= 3 else { return nil }
            self.init(red: parts[0] / 255, green: parts[1] / 255, blue: parts[2] / 255, alpha: parts.count > 3 ? parts[3] : 1)
            return
        }
        return nil
    }

    var luminance: CGFloat {
        var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0
        getRed(&r, green: &g, blue: &b, alpha: &a)
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
}
