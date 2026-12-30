import Foundation

public struct MotiTransform: Equatable, Sendable {
    public var tx: Double
    public var ty: Double
    public var scaleX: Double
    public var scaleY: Double
    public var rotationDeg: Double
    public var opacity: Double

    public static let identity = MotiTransform(tx: 0, ty: 0, scaleX: 1, scaleY: 1, rotationDeg: 0, opacity: 1)

    public init(tx: Double = 0, ty: Double = 0, scaleX: Double = 1, scaleY: Double = 1, rotationDeg: Double = 0, opacity: Double = 1) {
        self.tx = tx
        self.ty = ty
        self.scaleX = scaleX
        self.scaleY = scaleY
        self.rotationDeg = rotationDeg
        self.opacity = opacity
    }
}

public struct MotiBubbleFrameState: Equatable, Sendable {
    public var transform: MotiTransform
    public var earLeftDeg: Double
    public var earRightDeg: Double
    public var dashPhase: Double
    public var borderFlowPhase: Double
    public var shimmerProgress: Double
    public var tapBurstProgress: Double

    public init(
        transform: MotiTransform = .identity,
        earLeftDeg: Double = 0,
        earRightDeg: Double = 0,
        dashPhase: Double = 0,
        borderFlowPhase: Double = 0,
        shimmerProgress: Double = -0.5,
        tapBurstProgress: Double = 0
    ) {
        self.transform = transform
        self.earLeftDeg = earLeftDeg
        self.earRightDeg = earRightDeg
        self.dashPhase = dashPhase
        self.borderFlowPhase = borderFlowPhase
        self.shimmerProgress = shimmerProgress
        self.tapBurstProgress = tapBurstProgress
    }
}

/// Pure, deterministic motion math engine shared conceptually across iOS, Android, and Web.
/// Given the same recipe and timestamps (seconds), all three platforms evaluate identical values.
public enum MotiMotionEngine {
    private static let twoPi = 2.0 * Double.pi

    private static func clamp01(_ x: Double) -> Double {
        min(max(x, 0.0), 1.0)
    }

    private static func frac(_ x: Double) -> Double {
        let f = x - floor(x)
        return f < 0 ? f + 1.0 : f
    }

    /// Damped spring overshoot curve for jelly entrance (0..1 -> 0..~1.08..1).
    public static func easeOutBack(_ t: Double, overshoot: Double = 1.70158) -> Double {
        let u = clamp01(t)
        let c3 = overshoot + 1.0
        let x = u - 1.0
        return 1.0 + c3 * x * x * x + overshoot * x * x
    }

    public static func easeOutCubic(_ t: Double) -> Double {
        let u = clamp01(t)
        let inv = 1.0 - u
        return 1.0 - inv * inv * inv
    }

    /// Natural double-twitch ear curve in phase [0, 1].
    public static func earTwitchPulse(phase: Double, start: Double = 0.72, end: Double = 0.92) -> Double {
        let p = frac(phase)
        guard p >= start && p <= end else { return 0.0 }
        let local = (p - start) / (end - start)
        return sin(local * twoPi * 2.0) * sin(local * Double.pi)
    }

    /// Natural blink scaleY in [0.12, 1.0].
    public static func blinkScaleY(phase: Double, start: Double = 0.86, peak: Double = 0.91, end: Double = 0.96) -> Double {
        let p = frac(phase)
        guard p >= start && p <= end else { return 1.0 }
        if p <= peak {
            let u = (p - start) / (peak - start)
            return 1.0 - 0.88 * sin(u * Double.pi * 0.5)
        } else {
            let u = (p - peak) / (end - peak)
            return 0.12 + 0.88 * sin(u * Double.pi * 0.5)
        }
    }

    /// Evaluates bubble body transform and shader/stroke channels at time `timeSec`.
    /// - Parameters:
    ///   - timeSec: Continuous elapsed time in seconds.
    ///   - entranceAgeSec: Time since bubble appeared (nil or >= 0.65 means entrance finished).
    ///   - tapAgeSec: Time since user tapped bubble (nil or >= 0.65 means tap finished).
    ///   - isOutgoing: Mirrors horizontal breeze direction.
    ///   - reducedMotion: If true, disables idle oscillation and minimizes entrance.
    public static func evaluateBubble(
        recipe: MotiBubbleRecipe,
        timeSec: Double,
        entranceAgeSec: Double? = nil,
        tapAgeSec: Double? = nil,
        isOutgoing: Bool = false,
        reducedMotion: Bool = false
    ) -> MotiBubbleFrameState {
        let motion = recipe.motion
        let speed = max(0.4, min(2.0, motion.speed))
        let intensity = max(0.2, min(1.6, motion.intensity))
        let idleAllowed = !reducedMotion && recipe.performance.mode != .eco && motion.bubbleIdle != .none

        var tx = 0.0
        var ty = 0.0
        var sx = 1.0
        var sy = 1.0
        var rot = 0.0
        var opacity = 1.0

        var earL = 0.0
        var earR = 0.0
        var dashPhase = 0.0
        var borderFlowPhase = 0.0
        var shimmerProgress = -0.5
        var tapBurstProgress = 0.0

        // 1. Entrance animation (duration 0.48s)
        if let age = entranceAgeSec, age >= 0, age < 0.48, motion.entrance != .none {
            let u = clamp01(age / 0.48)
            if reducedMotion {
                opacity *= easeOutCubic(u)
            } else {
                switch motion.entrance {
                case .jellyPop:
                    let k = easeOutBack(u, overshoot: 1.55)
                    let wobble = sin(u * Double.pi * 2.0) * (1.0 - u) * 0.06
                    sx *= (0.72 + 0.28 * k + wobble)
                    sy *= (0.72 + 0.28 * k - wobble)
                    ty += (1.0 - easeOutCubic(u)) * 10.0
                    opacity *= clamp01(u * 2.4)
                case .floatIn:
                    let k = easeOutCubic(u)
                    ty += (1.0 - k) * 14.0
                    sx *= (0.94 + 0.06 * k)
                    sy *= (0.94 + 0.06 * k)
                    opacity *= k
                case .breezeIn:
                    let k = easeOutCubic(u)
                    let dir = isOutgoing ? 1.0 : -1.0
                    tx += dir * (1.0 - k) * 18.0
                    rot += dir * (1.0 - k) * 2.4
                    opacity *= k
                case .glowFade:
                    let k = easeOutCubic(u)
                    sx *= (0.96 + 0.04 * k)
                    sy *= (0.96 + 0.04 * k)
                    opacity *= k
                case .none:
                    break
                }
            }
        }

        // 2. Idle animation
        if idleAllowed {
            let t = timeSec * speed
            switch motion.bubbleIdle {
            case .breathe:
                let wave = sin(t * twoPi / 3.4)
                sx *= (1.0 + wave * 0.008 * intensity)
                sy *= (1.0 - wave * 0.006 * intensity)
                ty += wave * 0.45 * intensity
            case .jellySway:
                // Non-dizzy in-place pudding jiggle: zero rotation, zero horizontal drift.
                let p = frac(t / 3.6)
                let pulse = (p < 0.36) ? (exp(-(p / 0.36) * 3.8) * sin((p / 0.36) * Double.pi * 2.5)) : 0.0
                sx *= (1.0 + pulse * 0.022 * intensity)
                sy *= (1.0 - pulse * 0.019 * intensity)
            case .earTwitch:
                let wave = sin(t * twoPi / 3.4)
                sy *= (1.0 + wave * 0.006 * intensity)
                let pulse = earTwitchPulse(phase: t / 4.2)
                earL = -pulse * 11.0 * intensity
                earR = pulse * 7.5 * intensity
            case .dashMarch:
                dashPhase = frac(t / 2.4) * 16.0
            case .borderFlow:
                borderFlowPhase = frac(t / 3.6)
            case .shimmerSheen:
                let p = frac(t / 3.4)
                shimmerProgress = -0.4 + p * 1.8
                let wave = sin(t * twoPi / 3.4)
                sx *= (1.0 + wave * 0.006 * intensity)
                sy *= (1.0 - wave * 0.005 * intensity)
            case .none:
                break
            }
        }

        // 3. Tap interaction (duration 0.56s)
        if let tapAge = tapAgeSec, tapAge >= 0, tapAge < 0.56, motion.tap != .none {
            let u = clamp01(tapAge / 0.56)
            tapBurstProgress = u
            if !reducedMotion {
                let damp = exp(-u * 4.5) * sin(u * Double.pi * 3.0)
                switch motion.tap {
                case .squishSparkle:
                    sx *= (1.0 + damp * 0.09 * intensity)
                    sy *= (1.0 - damp * 0.08 * intensity)
                case .happyHop:
                    ty -= sin(u * Double.pi) * 6.5 * intensity
                    sx *= (1.0 - damp * 0.05 * intensity)
                    sy *= (1.0 + damp * 0.06 * intensity)
                case .heartBurst:
                    sx *= (1.0 + damp * 0.07 * intensity)
                    sy *= (1.0 + damp * 0.07 * intensity)
                case .none:
                    break
                }
            }
        }

        return MotiBubbleFrameState(
            transform: MotiTransform(tx: tx, ty: ty, scaleX: sx, scaleY: sy, rotationDeg: rot, opacity: opacity),
            earLeftDeg: earL,
            earRightDeg: earR,
            dashPhase: dashPhase,
            borderFlowPhase: borderFlowPhase,
            shimmerProgress: shimmerProgress,
            tapBurstProgress: tapBurstProgress
        )
    }

    /// Evaluates a single charm layer transform from its declared motion channel.
    public static func evaluateCharmLayer(
        motionChannel: String,
        recipe: MotiBubbleRecipe,
        timeSec: Double,
        tapAgeSec: Double? = nil,
        phaseOffset: Double = 0.0,
        reducedMotion: Bool = false
    ) -> MotiTransform {
        let motion = recipe.motion
        let speed = max(0.4, min(2.0, motion.speed))
        let intensity = max(0.2, min(1.6, motion.intensity))
        let modeScale: Double = {
            switch motion.charmIdle {
            case .none: return 0.0
            case .gentle: return 0.85
            case .lively: return 1.25
            case .twinkle: return 1.0
            }
        }()

        let idleAllowed = !reducedMotion && recipe.performance.mode != .eco && modeScale > 0
        let tx = 0.0
        var ty = 0.0
        var sx = 1.0
        var sy = 1.0
        var rot = 0.0
        var opacity = 1.0

        if idleAllowed {
            let t = (timeSec + phaseOffset) * speed
            let amp = intensity * modeScale
            switch motionChannel {
            case "charm-breathe":
                let w = sin(t * twoPi / 3.0)
                sx = 1.0 + w * 0.028 * amp
                sy = 1.0 - w * 0.024 * amp
                ty = w * 1.1 * amp
            case "ear-twitch-left":
                let pulse = earTwitchPulse(phase: t / 4.2)
                rot = -pulse * 12.0 * amp
            case "ear-twitch-right":
                let pulse = earTwitchPulse(phase: (t + 0.14) / 4.2)
                rot = pulse * 9.0 * amp
            case "blink":
                sy = blinkScaleY(phase: t / 3.8)
            case "float":
                let w = sin(t * twoPi / 2.8)
                ty = w * 2.4 * amp
                rot = cos(t * twoPi / 2.8) * 3.2 * amp
            case "twinkle":
                let w = 0.5 + 0.5 * sin(t * twoPi / 2.2)
                opacity = 0.38 + 0.62 * w
                let s = 0.88 + 0.22 * w
                sx = s
                sy = s
            case "twinkle-offset":
                let w = 0.5 + 0.5 * sin((t + 0.85) * twoPi / 2.2)
                opacity = 0.30 + 0.70 * w
                let s = 0.84 + 0.26 * w
                sx = s
                sy = s
            case "pixel-hop":
                let step = floor(frac(t / 1.8) * 4.0)
                ty = (step == 1.0 || step == 2.0) ? -2.2 * amp : 0.0
            default:
                break
            }
        }

        // Tap boost for charm layers
        if let tapAge = tapAgeSec, tapAge >= 0, tapAge < 0.56, motion.tap != .none, !reducedMotion {
            let u = clamp01(tapAge / 0.56)
            if motionChannel == "blink" {
                sy = min(sy, 1.0 - 0.85 * sin(u * Double.pi))
            } else {
                ty -= sin(u * Double.pi) * 5.2 * intensity
                rot += sin(u * Double.pi * 2.0) * 6.5 * intensity
            }
        }

        return MotiTransform(tx: tx, ty: ty, scaleX: sx, scaleY: sy, rotationDeg: rot, opacity: opacity)
    }
}
