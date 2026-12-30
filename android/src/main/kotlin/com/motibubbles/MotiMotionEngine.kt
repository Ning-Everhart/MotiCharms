package com.motibubbles

import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin

data class MotiTransform(
    val tx: Double = 0.0,
    val ty: Double = 0.0,
    val scaleX: Double = 1.0,
    val scaleY: Double = 1.0,
    val rotationDeg: Double = 0.0,
    val opacity: Double = 1.0
) {
    companion object {
        val IDENTITY = MotiTransform()
    }
}

data class MotiBubbleFrameState(
    val transform: MotiTransform = MotiTransform.IDENTITY,
    val earLeftDeg: Double = 0.0,
    val earRightDeg: Double = 0.0,
    val dashPhase: Double = 0.0,
    val borderFlowPhase: Double = 0.0,
    val shimmerProgress: Double = -0.5,
    val tapBurstProgress: Double = 0.0
)

/**
 * Deterministic motion math engine mirrored 1:1 with iOS MotiMotionEngine.swift and Web moti-bubbles.js.
 */
object MotiMotionEngine {
    private const val TWO_PI = 2.0 * PI

    private fun clamp01(x: Double): Double = min(max(x, 0.0), 1.0)

    private fun frac(x: Double): Double {
        val f = x - floor(x)
        return if (f < 0.0) f + 1.0 else f
    }

    fun easeOutBack(t: Double, overshoot: Double = 1.70158): Double {
        val u = clamp01(t)
        val c3 = overshoot + 1.0
        val x = u - 1.0
        return 1.0 + c3 * x * x * x + overshoot * x * x
    }

    fun easeOutCubic(t: Double): Double {
        val u = clamp01(t)
        val inv = 1.0 - u
        return 1.0 - inv * inv * inv
    }

    fun earTwitchPulse(phase: Double, start: Double = 0.72, end: Double = 0.92): Double {
        val p = frac(phase)
        if (p < start || p > end) return 0.0
        val local = (p - start) / (end - start)
        return sin(local * TWO_PI * 2.0) * sin(local * PI)
    }

    fun blinkScaleY(phase: Double, start: Double = 0.86, peak: Double = 0.91, end: Double = 0.96): Double {
        val p = frac(phase)
        if (p < start || p > end) return 1.0
        return if (p <= peak) {
            val u = (p - start) / (peak - start)
            1.0 - 0.88 * sin(u * PI * 0.5)
        } else {
            val u = (p - peak) / (end - peak)
            0.12 + 0.88 * sin(u * PI * 0.5)
        }
    }

    fun evaluateBubble(
        recipe: MotiBubbleRecipe,
        timeSec: Double,
        entranceAgeSec: Double? = null,
        tapAgeSec: Double? = null,
        isOutgoing: Boolean = false,
        reducedMotion: Boolean = false
    ): MotiBubbleFrameState {
        val motion = recipe.motion
        val speed = max(0.4, min(2.0, motion.speed))
        val intensity = max(0.2, min(1.6, motion.intensity))
        val idleAllowed = !reducedMotion && recipe.performance.mode != MotiPerformanceMode.ECO && motion.bubbleIdle != MotiBubbleIdle.NONE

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

        // 1. Entrance (0.48s)
        if (entranceAgeSec != null && entranceAgeSec >= 0.0 && entranceAgeSec < 0.48 && motion.entrance != MotiEntrance.NONE) {
            val u = clamp01(entranceAgeSec / 0.48)
            if (reducedMotion) {
                opacity *= easeOutCubic(u)
            } else {
                when (motion.entrance) {
                    MotiEntrance.JELLY_POP -> {
                        val k = easeOutBack(u, 1.55)
                        val wobble = sin(u * PI * 2.0) * (1.0 - u) * 0.06
                        sx *= (0.72 + 0.28 * k + wobble)
                        sy *= (0.72 + 0.28 * k - wobble)
                        ty += (1.0 - easeOutCubic(u)) * 10.0
                        opacity *= clamp01(u * 2.4)
                    }
                    MotiEntrance.FLOAT_IN -> {
                        val k = easeOutCubic(u)
                        ty += (1.0 - k) * 14.0
                        sx *= (0.94 + 0.06 * k)
                        sy *= (0.94 + 0.06 * k)
                        opacity *= k
                    }
                    MotiEntrance.BREEZE_IN -> {
                        val k = easeOutCubic(u)
                        val dir = if (isOutgoing) 1.0 else -1.0
                        tx += dir * (1.0 - k) * 18.0
                        rot += dir * (1.0 - k) * 2.4
                        opacity *= k
                    }
                    MotiEntrance.GLOW_FADE -> {
                        val k = easeOutCubic(u)
                        sx *= (0.96 + 0.04 * k)
                        sy *= (0.96 + 0.04 * k)
                        opacity *= k
                    }
                    MotiEntrance.NONE -> Unit
                }
            }
        }

        // 2. Idle
        if (idleAllowed) {
            val t = timeSec * speed
            when (motion.bubbleIdle) {
                MotiBubbleIdle.BREATHE -> {
                    val wave = sin(t * TWO_PI / 3.4)
                    sx *= (1.0 + wave * 0.008 * intensity)
                    sy *= (1.0 - wave * 0.006 * intensity)
                    ty += wave * 0.45 * intensity
                }
                MotiBubbleIdle.JELLY_SWAY -> {
                    val p = frac(t / 3.6)
                    val pulse = if (p < 0.36) exp(-(p / 0.36) * 3.8) * sin((p / 0.36) * PI * 2.5) else 0.0
                    sx *= (1.0 + pulse * 0.022 * intensity)
                    sy *= (1.0 - pulse * 0.019 * intensity)
                }
                MotiBubbleIdle.EAR_TWITCH -> {
                    val wave = sin(t * TWO_PI / 3.4)
                    sy *= (1.0 + wave * 0.006 * intensity)
                    val pulse = earTwitchPulse(t / 4.2)
                    earL = -pulse * 11.0 * intensity
                    earR = pulse * 7.5 * intensity
                }
                MotiBubbleIdle.DASH_MARCH -> {
                    dashPhase = frac(t / 2.4) * 16.0
                }
                MotiBubbleIdle.BORDER_FLOW -> {
                    borderFlowPhase = frac(t / 3.6)
                }
                MotiBubbleIdle.SHIMMER_SHEEN -> {
                    val p = frac(t / 3.4)
                    shimmerProgress = -0.4 + p * 1.8
                    val wave = sin(t * TWO_PI / 3.4)
                    sx *= (1.0 + wave * 0.006 * intensity)
                    sy *= (1.0 - wave * 0.005 * intensity)
                }
                MotiBubbleIdle.NONE -> Unit
            }
        }

        // 3. Tap (0.56s)
        if (tapAgeSec != null && tapAgeSec >= 0.0 && tapAgeSec < 0.56 && motion.tap != MotiTapEffect.NONE) {
            val u = clamp01(tapAgeSec / 0.56)
            tapBurstProgress = u
            if (!reducedMotion) {
                val damp = exp(-u * 4.5) * sin(u * PI * 3.0)
                when (motion.tap) {
                    MotiTapEffect.SQUISH_SPARKLE -> {
                        sx *= (1.0 + damp * 0.09 * intensity)
                        sy *= (1.0 - damp * 0.08 * intensity)
                    }
                    MotiTapEffect.HAPPY_HOP -> {
                        ty -= sin(u * PI) * 6.5 * intensity
                        sx *= (1.0 - damp * 0.05 * intensity)
                        sy *= (1.0 + damp * 0.06 * intensity)
                    }
                    MotiTapEffect.HEART_BURST -> {
                        sx *= (1.0 + damp * 0.07 * intensity)
                        sy *= (1.0 + damp * 0.07 * intensity)
                    }
                    MotiTapEffect.NONE -> Unit
                }
            }
        }

        return MotiBubbleFrameState(
            transform = MotiTransform(tx, ty, sx, sy, rot, opacity),
            earLeftDeg = earL,
            earRightDeg = earR,
            dashPhase = dashPhase,
            borderFlowPhase = borderFlowPhase,
            shimmerProgress = shimmerProgress,
            tapBurstProgress = tapBurstProgress
        )
    }

    fun evaluateCharmLayer(
        motionChannel: String,
        recipe: MotiBubbleRecipe,
        timeSec: Double,
        tapAgeSec: Double? = null,
        phaseOffset: Double = 0.0,
        reducedMotion: Boolean = false
    ): MotiTransform {
        val motion = recipe.motion
        val speed = max(0.4, min(2.0, motion.speed))
        val intensity = max(0.2, min(1.6, motion.intensity))
        val modeScale = when (motion.charmIdle) {
            MotiCharmIdle.NONE -> 0.0
            MotiCharmIdle.GENTLE -> 0.85
            MotiCharmIdle.LIVELY -> 1.25
            MotiCharmIdle.TWINKLE -> 1.0
        }

        val idleAllowed = !reducedMotion && recipe.performance.mode != MotiPerformanceMode.ECO && modeScale > 0.0
        val tx = 0.0
        var ty = 0.0
        var sx = 1.0
        var sy = 1.0
        var rot = 0.0
        var opacity = 1.0

        if (idleAllowed) {
            val t = (timeSec + phaseOffset) * speed
            val amp = intensity * modeScale
            when (motionChannel) {
                "charm-breathe" -> {
                    val w = sin(t * TWO_PI / 3.0)
                    sx = 1.0 + w * 0.028 * amp
                    sy = 1.0 - w * 0.024 * amp
                    ty = w * 1.1 * amp
                }
                "ear-twitch-left" -> {
                    val pulse = earTwitchPulse(t / 4.2)
                    rot = -pulse * 12.0 * amp
                }
                "ear-twitch-right" -> {
                    val pulse = earTwitchPulse((t + 0.14) / 4.2)
                    rot = pulse * 9.0 * amp
                }
                "blink" -> {
                    sy = blinkScaleY(t / 3.8)
                }
                "float" -> {
                    val w = sin(t * TWO_PI / 2.8)
                    ty = w * 2.4 * amp
                    rot = cos(t * TWO_PI / 2.8) * 3.2 * amp
                }
                "twinkle" -> {
                    val w = 0.5 + 0.5 * sin(t * TWO_PI / 2.2)
                    opacity = 0.38 + 0.62 * w
                    val s = 0.88 + 0.22 * w
                    sx = s
                    sy = s
                }
                "twinkle-offset" -> {
                    val w = 0.5 + 0.5 * sin((t + 0.85) * TWO_PI / 2.2)
                    opacity = 0.30 + 0.70 * w
                    val s = 0.84 + 0.26 * w
                    sx = s
                    sy = s
                }
                "pixel-hop" -> {
                    val step = floor(frac(t / 1.8) * 4.0)
                    ty = if (step == 1.0 || step == 2.0) -2.2 * amp else 0.0
                }
            }
        }

        if (tapAgeSec != null && tapAgeSec >= 0.0 && tapAgeSec < 0.56 && motion.tap != MotiTapEffect.NONE && !reducedMotion) {
            val u = clamp01(tapAgeSec / 0.56)
            if (motionChannel == "blink") {
                sy = min(sy, 1.0 - 0.85 * sin(u * PI))
            } else {
                ty -= sin(u * PI) * 5.2 * intensity
                rot += sin(u * PI * 2.0) * 6.5 * intensity
            }
        }

        return MotiTransform(tx, ty, sx, sy, rot, opacity)
    }
}
