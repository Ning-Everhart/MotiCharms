import Foundation
import SwiftUI

public struct MotiVectorPrimitive: Codable, Sendable {
    public var type: String
    public var d: String?
    public var cx: Double?
    public var cy: Double?
    public var r: Double?
    public var rx: Double?
    public var ry: Double?
    public var x: Double?
    public var y: Double?
    public var width: Double?
    public var height: Double?
    public var fill: String?
    public var stroke: String?
    public var strokeWidth: Double?
    public var opacity: Double?
}

public struct MotiVectorLayer: Codable, Sendable {
    public var id: String
    public var role: String
    public var pivot: [Double]
    public var motion: String
    public var primitives: [MotiVectorPrimitive]
}

public struct MotiCharmColors: Codable, Sendable {
    public var primary: String
    public var accent: String
    public var stroke: String
}

public struct MotiCharmAsset: Codable, Sendable {
    public var name: String
    public var style: String
    public var defaultColors: MotiCharmColors
    public var layers: [MotiVectorLayer]
}

public struct MotiMotionPack: Codable, Sendable {
    public var version: String
    public var charms: [String: MotiCharmAsset]

    public static let bundled: MotiMotionPack = {
        guard let url = Bundle.module.url(forResource: "motion-pack", withExtension: "json"),
              let data = try? Data(contentsOf: url),
              let pack = try? JSONDecoder().decode(MotiMotionPack.self, from: data) else {
            return MotiMotionPack(version: "1.0", charms: [:])
        }
        return pack
    }()
}

public struct MotiCharmCatalogItem: Codable, Equatable, Identifiable, Sendable {
    public var id: String
    public var category: String
    public var num: String
    public var name: String
    public var desc: String
    public var group: String
}

public struct MotiCharmCatalog: Codable, Equatable, Sendable {
    public var version: String
    public var total: Int
    public var items: [MotiCharmCatalogItem]

    public static let bundled: MotiCharmCatalog = {
        guard let url = Bundle.module.url(forResource: "moti-catalog-100", withExtension: "json"),
              let data = try? Data(contentsOf: url),
              let catalog = try? JSONDecoder().decode(MotiCharmCatalog.self, from: data) else {
            return MotiCharmCatalog(version: "1.0", total: 0, items: [])
        }
        return catalog
    }()

    public static var bundledLiveEngineURL: URL? {
        Bundle.module.url(forResource: "moti-charms-100", withExtension: "js")
    }

    public static let bundledLiveEngineSource: String = {
        guard let url = bundledLiveEngineURL,
              let src = try? String(contentsOf: url, encoding: .utf8) else {
            return ""
        }
        return src
    }()

    public func contains(_ id: String) -> Bool {
        items.contains { $0.id == id }
    }
}

/// Native SwiftUI bubble outline supporting rounded, ticket, cloud, pixel, and animal frames.
public struct MotiBubbleShape: Shape {
    public var kind: MotiShape
    public var cornerRadius: CGFloat

    public init(kind: MotiShape, cornerRadius: CGFloat) {
        self.kind = kind
        self.cornerRadius = cornerRadius
    }

    public func path(in rect: CGRect) -> Path {
        let w = rect.width
        let h = rect.height
        let r = min(cornerRadius, w * 0.5, h * 0.5)

        switch kind {
        case .ticket:
            let n: CGFloat = min(6, h * 0.22)
            let my = rect.midY
            var p = Path()
            p.move(to: CGPoint(x: rect.minX + r, y: rect.minY))
            p.addLine(to: CGPoint(x: rect.maxX - r, y: rect.minY))
            p.addQuadCurve(to: CGPoint(x: rect.maxX, y: rect.minY + r), control: CGPoint(x: rect.maxX, y: rect.minY))
            p.addLine(to: CGPoint(x: rect.maxX, y: my - n))
            p.addArc(center: CGPoint(x: rect.maxX, y: my), radius: n, startAngle: .degrees(-90), endAngle: .degrees(90), clockwise: true)
            p.addLine(to: CGPoint(x: rect.maxX, y: rect.maxY - r))
            p.addQuadCurve(to: CGPoint(x: rect.maxX - r, y: rect.maxY), control: CGPoint(x: rect.maxX, y: rect.maxY))
            p.addLine(to: CGPoint(x: rect.minX + r, y: rect.maxY))
            p.addQuadCurve(to: CGPoint(x: rect.minX, y: rect.maxY - r), control: CGPoint(x: rect.minX, y: rect.maxY))
            p.addLine(to: CGPoint(x: rect.minX, y: my + n))
            p.addArc(center: CGPoint(x: rect.minX, y: my), radius: n, startAngle: .degrees(90), endAngle: .degrees(270), clockwise: true)
            p.addLine(to: CGPoint(x: rect.minX, y: rect.minY + r))
            p.addQuadCurve(to: CGPoint(x: rect.minX + r, y: rect.minY), control: CGPoint(x: rect.minX, y: rect.minY))
            p.closeSubpath()
            return p

        case .cloud:
            let m: CGFloat = 4
            var p = Path()
            p.move(to: CGPoint(x: rect.minX + r, y: rect.minY))
            p.addQuadCurve(to: CGPoint(x: rect.minX + w * 0.5, y: rect.minY + 1), control: CGPoint(x: rect.minX + w * 0.3, y: rect.minY - m))
            p.addQuadCurve(to: CGPoint(x: rect.maxX - r, y: rect.minY), control: CGPoint(x: rect.minX + w * 0.72, y: rect.minY - m))
            p.addQuadCurve(to: CGPoint(x: rect.maxX, y: rect.minY + r), control: CGPoint(x: rect.maxX + 2, y: rect.minY))
            p.addQuadCurve(to: CGPoint(x: rect.maxX, y: rect.maxY - r), control: CGPoint(x: rect.maxX + 3, y: rect.midY))
            p.addQuadCurve(to: CGPoint(x: rect.maxX - r, y: rect.maxY), control: CGPoint(x: rect.maxX, y: rect.maxY + 1))
            p.addQuadCurve(to: CGPoint(x: rect.minX + w * 0.5, y: rect.maxY - 1), control: CGPoint(x: rect.minX + w * 0.7, y: rect.maxY + m))
            p.addQuadCurve(to: CGPoint(x: rect.minX + r, y: rect.maxY), control: CGPoint(x: rect.minX + w * 0.3, y: rect.maxY + m))
            p.addQuadCurve(to: CGPoint(x: rect.minX, y: rect.maxY - r), control: CGPoint(x: rect.minX - 2, y: rect.maxY))
            p.addQuadCurve(to: CGPoint(x: rect.minX, y: rect.minY + r), control: CGPoint(x: rect.minX - 3, y: rect.midY))
            p.addQuadCurve(to: CGPoint(x: rect.minX + r, y: rect.minY), control: CGPoint(x: rect.minX, y: rect.minY))
            p.closeSubpath()
            return p

        case .pixel:
            let s: CGFloat = 4
            var p = Path()
            p.move(to: CGPoint(x: rect.minX + s, y: rect.minY))
            p.addLine(to: CGPoint(x: rect.maxX - s, y: rect.minY))
            p.addLine(to: CGPoint(x: rect.maxX - s, y: rect.minY + s))
            p.addLine(to: CGPoint(x: rect.maxX, y: rect.minY + s))
            p.addLine(to: CGPoint(x: rect.maxX, y: rect.maxY - s))
            p.addLine(to: CGPoint(x: rect.maxX - s, y: rect.maxY - s))
            p.addLine(to: CGPoint(x: rect.maxX - s, y: rect.maxY))
            p.addLine(to: CGPoint(x: rect.minX + s, y: rect.maxY))
            p.addLine(to: CGPoint(x: rect.minX + s, y: rect.maxY - s))
            p.addLine(to: CGPoint(x: rect.minX, y: rect.maxY - s))
            p.addLine(to: CGPoint(x: rect.minX, y: rect.minY + s))
            p.addLine(to: CGPoint(x: rect.minX + s, y: rect.minY + s))
            p.closeSubpath()
            return p

        default:
            return RoundedRectangle(cornerRadius: r, style: .continuous).path(in: rect)
        }
    }
}

/// Minimal SVG path parser supporting M, L, Q, C, Z commands used in motion-pack.json.
public enum MotiSVGPathParser {
    public static func parse(_ d: String) -> Path {
        var path = Path()
        let tokens = tokenize(d)
        var i = 0
        var cmd: Character = "M"
        while i < tokens.count {
            let tok = tokens[i]
            if tok.count == 1, let ch = tok.first, ch.isLetter {
                cmd = ch
                i += 1
                if cmd == "Z" || cmd == "z" {
                    path.closeSubpath()
                }
                continue
            }
            switch cmd {
            case "M":
                guard i + 1 < tokens.count, let x = Double(tokens[i]), let y = Double(tokens[i + 1]) else { i += 1; continue }
                path.move(to: CGPoint(x: x, y: y))
                i += 2
                cmd = "L"
            case "L":
                guard i + 1 < tokens.count, let x = Double(tokens[i]), let y = Double(tokens[i + 1]) else { i += 1; continue }
                path.addLine(to: CGPoint(x: x, y: y))
                i += 2
            case "Q":
                guard i + 3 < tokens.count,
                      let cx = Double(tokens[i]), let cy = Double(tokens[i + 1]),
                      let x = Double(tokens[i + 2]), let y = Double(tokens[i + 3]) else { i += 1; continue }
                path.addQuadCurve(to: CGPoint(x: x, y: y), control: CGPoint(x: cx, y: cy))
                i += 4
            case "C":
                guard i + 5 < tokens.count,
                      let c1x = Double(tokens[i]), let c1y = Double(tokens[i + 1]),
                      let c2x = Double(tokens[i + 2]), let c2y = Double(tokens[i + 3]),
                      let x = Double(tokens[i + 4]), let y = Double(tokens[i + 5]) else { i += 1; continue }
                path.addCurve(
                    to: CGPoint(x: x, y: y),
                    control1: CGPoint(x: c1x, y: c1y),
                    control2: CGPoint(x: c2x, y: c2y)
                )
                i += 6
            default:
                i += 1
            }
        }
        return path
    }

    private static func tokenize(_ d: String) -> [String] {
        var result: [String] = []
        var buf = ""
        for ch in d {
            if ch.isLetter {
                if !buf.isEmpty { result.append(buf); buf = "" }
                result.append(String(ch))
            } else if ch == "," || ch.isWhitespace {
                if !buf.isEmpty { result.append(buf); buf = "" }
            } else if ch == "-" && !buf.isEmpty {
                result.append(buf)
                buf = "-"
            } else {
                buf.append(ch)
            }
        }
        if !buf.isEmpty { result.append(buf) }
        return result
    }
}

public extension Color {
    init(motiHex: String) {
        let hex = motiHex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var value: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&value)
        let r, g, b, a: Double
        switch hex.count {
        case 6:
            r = Double((value >> 16) & 0xFF) / 255.0
            g = Double((value >> 8) & 0xFF) / 255.0
            b = Double(value & 0xFF) / 255.0
            a = 1.0
        case 8:
            r = Double((value >> 24) & 0xFF) / 255.0
            g = Double((value >> 16) & 0xFF) / 255.0
            b = Double((value >> 8) & 0xFF) / 255.0
            a = Double(value & 0xFF) / 255.0
        default:
            r = 1; g = 1; b = 1; a = 1
        }
        self.init(.sRGB, red: r, green: g, blue: b, opacity: a)
    }
}
