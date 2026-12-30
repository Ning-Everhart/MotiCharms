import Foundation

public enum MotiStyle: String, Codable, CaseIterable, Sendable {
    case mochi
    case jellyGlass = "jelly-glass"
    case starlightNote = "starlight-note"
    case pixelCandy = "pixel-candy"
}

public enum MotiShape: String, Codable, CaseIterable, Sendable {
    case rounded
    case cat
    case bear
    case bunny
    case cloud
    case ticket
    case pixel
}

public enum MotiFillType: String, Codable, CaseIterable, Sendable {
    case solid
    case gradient
    case glass
}

public enum MotiBorderStyle: String, Codable, CaseIterable, Sendable {
    case solid
    case dashed
    case dotted
    case double
}

public enum MotiEntrance: String, Codable, CaseIterable, Sendable {
    case none
    case jellyPop = "jelly-pop"
    case floatIn = "float-in"
    case breezeIn = "breeze-in"
    case glowFade = "glow-fade"
}

public enum MotiBubbleIdle: String, Codable, CaseIterable, Sendable {
    case none
    case breathe
    case borderFlow = "border-flow"
    case dashMarch = "dash-march"
    case jellySway = "jelly-sway"
    case earTwitch = "ear-twitch"
    case shimmerSheen = "shimmer-sheen"
}

public enum MotiCharmIdle: String, Codable, CaseIterable, Sendable {
    case none
    case gentle
    case lively
    case twinkle
}

public enum MotiTapEffect: String, Codable, CaseIterable, Sendable {
    case none
    case squishSparkle = "squish-sparkle"
    case happyHop = "happy-hop"
    case heartBurst = "heart-burst"
}

public enum MotiPerformanceMode: String, Codable, CaseIterable, Sendable {
    case vivid
    case balanced
    case eco

    /// Target animation cadence in frames per second for idle motion.
    public var targetFPS: Double {
        switch self {
        case .vivid: return 60.0
        case .balanced: return 30.0
        case .eco: return 0.0
        }
    }
}

public struct MotiFill: Codable, Equatable, Sendable {
    public var type: MotiFillType
    public var color: String
    public var colorEnd: String?
    public var opacity: Double
    public var softShadow: Bool

    public init(type: MotiFillType = .solid, color: String = "#FFF6F9", colorEnd: String? = nil, opacity: Double = 1.0, softShadow: Bool = true) {
        self.type = type
        self.color = color
        self.colorEnd = colorEnd
        self.opacity = opacity
        self.softShadow = softShadow
    }

    public init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        type = try c.decode(MotiFillType.self, forKey: .type)
        color = try c.decode(String.self, forKey: .color)
        colorEnd = try c.decodeIfPresent(String.self, forKey: .colorEnd)
        opacity = try c.decodeIfPresent(Double.self, forKey: .opacity) ?? 1.0
        softShadow = try c.decodeIfPresent(Bool.self, forKey: .softShadow) ?? true
    }
}

public struct MotiBorder: Codable, Equatable, Sendable {
    public var enabled: Bool
    public var width: Double
    public var color: String
    public var colorEnd: String?
    public var style: MotiBorderStyle

    public init(enabled: Bool = true, width: Double = 1.8, color: String = "#F3B6C8", colorEnd: String? = nil, style: MotiBorderStyle = .solid) {
        self.enabled = enabled
        self.width = width
        self.color = color
        self.colorEnd = colorEnd
        self.style = style
    }
}

public struct MotiCharmSlot: Codable, Equatable, Sendable {
    public var id: String
    public var primaryColor: String?
    public var accentColor: String?
    public var strokeColor: String?
    public var scale: Double
    public var offsetX: Double
    public var offsetY: Double
    public var rotationDeg: Double

    public init(
        id: String,
        primaryColor: String? = nil,
        accentColor: String? = nil,
        strokeColor: String? = nil,
        scale: Double = 1.0,
        offsetX: Double = 0,
        offsetY: Double = 0,
        rotationDeg: Double = 0
    ) {
        self.id = id
        self.primaryColor = primaryColor
        self.accentColor = accentColor
        self.strokeColor = strokeColor
        self.scale = scale
        self.offsetX = offsetX
        self.offsetY = offsetY
        self.rotationDeg = rotationDeg
    }

    public init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        id = try c.decode(String.self, forKey: .id)
        primaryColor = try c.decodeIfPresent(String.self, forKey: .primaryColor)
        accentColor = try c.decodeIfPresent(String.self, forKey: .accentColor)
        strokeColor = try c.decodeIfPresent(String.self, forKey: .strokeColor)
        scale = try c.decodeIfPresent(Double.self, forKey: .scale) ?? 1.0
        offsetX = try c.decodeIfPresent(Double.self, forKey: .offsetX) ?? 0.0
        offsetY = try c.decodeIfPresent(Double.self, forKey: .offsetY) ?? 0.0
        rotationDeg = try c.decodeIfPresent(Double.self, forKey: .rotationDeg) ?? 0.0
    }
}

public struct MotiCharms: Codable, Equatable, Sendable {
    public var topLeft: MotiCharmSlot?
    public var topRight: MotiCharmSlot?
    public var bottomLeft: MotiCharmSlot?
    public var bottomRight: MotiCharmSlot?

    public init(topLeft: MotiCharmSlot? = nil, topRight: MotiCharmSlot? = nil, bottomLeft: MotiCharmSlot? = nil, bottomRight: MotiCharmSlot? = nil) {
        self.topLeft = topLeft
        self.topRight = topRight
        self.bottomLeft = bottomLeft
        self.bottomRight = bottomRight
    }
}

public struct MotiMotionConfig: Codable, Equatable, Sendable {
    public var entrance: MotiEntrance
    public var bubbleIdle: MotiBubbleIdle
    public var charmIdle: MotiCharmIdle
    public var tap: MotiTapEffect
    public var speed: Double
    public var intensity: Double

    public init(
        entrance: MotiEntrance = .jellyPop,
        bubbleIdle: MotiBubbleIdle = .breathe,
        charmIdle: MotiCharmIdle = .gentle,
        tap: MotiTapEffect = .squishSparkle,
        speed: Double = 1.0,
        intensity: Double = 1.0
    ) {
        self.entrance = entrance
        self.bubbleIdle = bubbleIdle
        self.charmIdle = charmIdle
        self.tap = tap
        self.speed = speed
        self.intensity = intensity
    }
}

public struct MotiPerformanceConfig: Codable, Equatable, Sendable {
    public var mode: MotiPerformanceMode
    public var pauseOffscreen: Bool
    public var respectReducedMotion: Bool
    public var maxActiveInList: Int

    public init(mode: MotiPerformanceMode = .balanced, pauseOffscreen: Bool = true, respectReducedMotion: Bool = true, maxActiveInList: Int = 6) {
        self.mode = mode
        self.pauseOffscreen = pauseOffscreen
        self.respectReducedMotion = respectReducedMotion
        self.maxActiveInList = maxActiveInList
    }
}

public struct MotiBubbleRecipe: Codable, Equatable, Sendable {
    public var version: String
    public var id: String
    public var name: String?
    public var style: MotiStyle
    public var shape: MotiShape
    public var cornerRadius: Double
    public var palette: String?
    public var fill: MotiFill
    public var border: MotiBorder
    public var textColor: String?
    public var charms: MotiCharms?
    public var motion: MotiMotionConfig
    public var performance: MotiPerformanceConfig

    public init(
        version: String = "1.0",
        id: String = "custom",
        name: String? = nil,
        style: MotiStyle = .mochi,
        shape: MotiShape = .cat,
        cornerRadius: Double = 22,
        palette: String? = "sakura",
        fill: MotiFill = MotiFill(),
        border: MotiBorder = MotiBorder(),
        textColor: String? = "#5C404B",
        charms: MotiCharms? = nil,
        motion: MotiMotionConfig = MotiMotionConfig(),
        performance: MotiPerformanceConfig = MotiPerformanceConfig()
    ) {
        self.version = version
        self.id = id
        self.name = name
        self.style = style
        self.shape = shape
        self.cornerRadius = cornerRadius
        self.palette = palette
        self.fill = fill
        self.border = border
        self.textColor = textColor
        self.charms = charms
        self.motion = motion
        self.performance = performance
    }

    public init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        version = try c.decode(String.self, forKey: .version)
        id = try c.decode(String.self, forKey: .id)
        name = try c.decodeIfPresent(String.self, forKey: .name)
        style = try c.decode(MotiStyle.self, forKey: .style)
        shape = try c.decode(MotiShape.self, forKey: .shape)
        cornerRadius = try c.decodeIfPresent(Double.self, forKey: .cornerRadius) ?? 20.0
        palette = try c.decodeIfPresent(String.self, forKey: .palette)
        fill = try c.decode(MotiFill.self, forKey: .fill)
        border = try c.decode(MotiBorder.self, forKey: .border)
        textColor = try c.decodeIfPresent(String.self, forKey: .textColor)
        charms = try c.decodeIfPresent(MotiCharms.self, forKey: .charms)
        motion = try c.decode(MotiMotionConfig.self, forKey: .motion)
        performance = try c.decode(MotiPerformanceConfig.self, forKey: .performance)
    }

    public static func fromJSON(_ json: String) throws -> MotiBubbleRecipe {
        let data = Data(json.utf8)
        return try JSONDecoder().decode(MotiBubbleRecipe.self, from: data)
    }

    public func toJSON(pretty: Bool = true) throws -> String {
        let encoder = JSONEncoder()
        if pretty {
            encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
        }
        let data = try encoder.encode(self)
        return String(decoding: data, as: UTF8.self)
    }
}
