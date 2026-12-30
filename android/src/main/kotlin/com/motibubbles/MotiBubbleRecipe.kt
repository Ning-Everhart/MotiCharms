package com.motibubbles

import org.json.JSONObject

enum class MotiStyle(val raw: String) {
    MOCHI("mochi"),
    JELLY_GLASS("jelly-glass"),
    STARLIGHT_NOTE("starlight-note"),
    PIXEL_CANDY("pixel-candy");

    companion object {
        fun fromRaw(v: String?): MotiStyle = values().firstOrNull { it.raw == v } ?: MOCHI
    }
}

enum class MotiShape(val raw: String) {
    ROUNDED("rounded"),
    CAT("cat"),
    BEAR("bear"),
    BUNNY("bunny"),
    CLOUD("cloud"),
    TICKET("ticket"),
    PIXEL("pixel");

    companion object {
        fun fromRaw(v: String?): MotiShape = values().firstOrNull { it.raw == v } ?: ROUNDED
    }
}

enum class MotiFillType(val raw: String) {
    SOLID("solid"),
    GRADIENT("gradient"),
    GLASS("glass");

    companion object {
        fun fromRaw(v: String?): MotiFillType = values().firstOrNull { it.raw == v } ?: SOLID
    }
}

enum class MotiBorderStyle(val raw: String) {
    SOLID("solid"),
    DASHED("dashed"),
    DOTTED("dotted"),
    DOUBLE("double");

    companion object {
        fun fromRaw(v: String?): MotiBorderStyle = values().firstOrNull { it.raw == v } ?: SOLID
    }
}

enum class MotiEntrance(val raw: String) {
    NONE("none"),
    JELLY_POP("jelly-pop"),
    FLOAT_IN("float-in"),
    BREEZE_IN("breeze-in"),
    GLOW_FADE("glow-fade");

    companion object {
        fun fromRaw(v: String?): MotiEntrance = values().firstOrNull { it.raw == v } ?: JELLY_POP
    }
}

enum class MotiBubbleIdle(val raw: String) {
    NONE("none"),
    BREATHE("breathe"),
    BORDER_FLOW("border-flow"),
    DASH_MARCH("dash-march"),
    JELLY_SWAY("jelly-sway"),
    EAR_TWITCH("ear-twitch"),
    SHIMMER_SHEEN("shimmer-sheen");

    companion object {
        fun fromRaw(v: String?): MotiBubbleIdle = values().firstOrNull { it.raw == v } ?: BREATHE
    }
}

enum class MotiCharmIdle(val raw: String) {
    NONE("none"),
    GENTLE("gentle"),
    LIVELY("lively"),
    TWINKLE("twinkle");

    companion object {
        fun fromRaw(v: String?): MotiCharmIdle = values().firstOrNull { it.raw == v } ?: GENTLE
    }
}

enum class MotiTapEffect(val raw: String) {
    NONE("none"),
    SQUISH_SPARKLE("squish-sparkle"),
    HAPPY_HOP("happy-hop"),
    HEART_BURST("heart-burst");

    companion object {
        fun fromRaw(v: String?): MotiTapEffect = values().firstOrNull { it.raw == v } ?: SQUISH_SPARKLE
    }
}

enum class MotiPerformanceMode(val raw: String, val targetFPS: Double) {
    VIVID("vivid", 60.0),
    BALANCED("balanced", 30.0),
    ECO("eco", 0.0);

    companion object {
        fun fromRaw(v: String?): MotiPerformanceMode = values().firstOrNull { it.raw == v } ?: BALANCED
    }
}

data class MotiFill(
    val type: MotiFillType = MotiFillType.SOLID,
    val color: String = "#FFF6F9",
    val colorEnd: String? = null,
    val opacity: Double = 1.0,
    val softShadow: Boolean = true
)

data class MotiBorder(
    val enabled: Boolean = true,
    val width: Double = 1.8,
    val color: String = "#F3B6C8",
    val colorEnd: String? = null,
    val style: MotiBorderStyle = MotiBorderStyle.SOLID
)

data class MotiCharmSlot(
    val id: String,
    val primaryColor: String? = null,
    val accentColor: String? = null,
    val strokeColor: String? = null,
    val scale: Double = 1.0,
    val offsetX: Double = 0.0,
    val offsetY: Double = 0.0,
    val rotationDeg: Double = 0.0
)

data class MotiCharms(
    val topLeft: MotiCharmSlot? = null,
    val topRight: MotiCharmSlot? = null,
    val bottomLeft: MotiCharmSlot? = null,
    val bottomRight: MotiCharmSlot? = null
)

data class MotiMotionConfig(
    val entrance: MotiEntrance = MotiEntrance.JELLY_POP,
    val bubbleIdle: MotiBubbleIdle = MotiBubbleIdle.BREATHE,
    val charmIdle: MotiCharmIdle = MotiCharmIdle.GENTLE,
    val tap: MotiTapEffect = MotiTapEffect.SQUISH_SPARKLE,
    val speed: Double = 1.0,
    val intensity: Double = 1.0
)

data class MotiPerformanceConfig(
    val mode: MotiPerformanceMode = MotiPerformanceMode.BALANCED,
    val pauseOffscreen: Boolean = true,
    val respectReducedMotion: Boolean = true,
    val maxActiveInList: Int = 6
)

data class MotiBubbleRecipe(
    val version: String = "1.0",
    val id: String = "custom",
    val name: String? = null,
    val style: MotiStyle = MotiStyle.MOCHI,
    val shape: MotiShape = MotiShape.CAT,
    val cornerRadius: Double = 22.0,
    val palette: String? = "sakura",
    val fill: MotiFill = MotiFill(),
    val border: MotiBorder = MotiBorder(),
    val textColor: String? = "#5C404B",
    val charms: MotiCharms? = null,
    val motion: MotiMotionConfig = MotiMotionConfig(),
    val performance: MotiPerformanceConfig = MotiPerformanceConfig()
) {
    fun toJsonString(): String {
        val root = JSONObject()
        root.put("version", version)
        root.put("id", id)
        if (name != null) root.put("name", name)
        root.put("style", style.raw)
        root.put("shape", shape.raw)
        root.put("cornerRadius", cornerRadius)
        if (palette != null) root.put("palette", palette)
        root.put("fill", JSONObject().apply {
            put("type", fill.type.raw)
            put("color", fill.color)
            if (fill.colorEnd != null) put("colorEnd", fill.colorEnd)
            put("opacity", fill.opacity)
            put("softShadow", fill.softShadow)
        })
        root.put("border", JSONObject().apply {
            put("enabled", border.enabled)
            put("width", border.width)
            put("color", border.color)
            if (border.colorEnd != null) put("colorEnd", border.colorEnd)
            put("style", border.style.raw)
        })
        if (textColor != null) root.put("textColor", textColor)
        if (charms != null) {
            root.put("charms", JSONObject().apply {
                put("topLeft", charms.topLeft?.toJson() ?: JSONObject.NULL)
                put("topRight", charms.topRight?.toJson() ?: JSONObject.NULL)
                put("bottomLeft", charms.bottomLeft?.toJson() ?: JSONObject.NULL)
                put("bottomRight", charms.bottomRight?.toJson() ?: JSONObject.NULL)
            })
        }
        root.put("motion", JSONObject().apply {
            put("entrance", motion.entrance.raw)
            put("bubbleIdle", motion.bubbleIdle.raw)
            put("charmIdle", motion.charmIdle.raw)
            put("tap", motion.tap.raw)
            put("speed", motion.speed)
            put("intensity", motion.intensity)
        })
        root.put("performance", JSONObject().apply {
            put("mode", performance.mode.raw)
            put("pauseOffscreen", performance.pauseOffscreen)
            put("respectReducedMotion", performance.respectReducedMotion)
            put("maxActiveInList", performance.maxActiveInList)
        })
        return root.toString(2)
    }

    private fun MotiCharmSlot.toJson(): JSONObject = JSONObject().apply {
        put("id", id)
        if (primaryColor != null) put("primaryColor", primaryColor)
        if (accentColor != null) put("accentColor", accentColor)
        if (strokeColor != null) put("strokeColor", strokeColor)
        put("scale", scale)
        put("offsetX", offsetX)
        put("offsetY", offsetY)
        put("rotationDeg", rotationDeg)
    }

    companion object {
        fun fromJson(json: String): MotiBubbleRecipe {
            val o = JSONObject(json)
            val fillObj = o.optJSONObject("fill") ?: JSONObject()
            val borderObj = o.optJSONObject("border") ?: JSONObject()
            val motionObj = o.optJSONObject("motion") ?: JSONObject()
            val perfObj = o.optJSONObject("performance") ?: JSONObject()
            val charmsObj = o.optJSONObject("charms")

            fun parseSlot(key: String): MotiCharmSlot? {
                val s = charmsObj?.optJSONObject(key) ?: return null
                val id = s.optString("id", "")
                if (id.isEmpty()) return null
                return MotiCharmSlot(
                    id = id,
                    primaryColor = s.optString("primaryColor").takeIf { it.isNotEmpty() },
                    accentColor = s.optString("accentColor").takeIf { it.isNotEmpty() },
                    strokeColor = s.optString("strokeColor").takeIf { it.isNotEmpty() },
                    scale = s.optDouble("scale", 1.0),
                    offsetX = s.optDouble("offsetX", 0.0),
                    offsetY = s.optDouble("offsetY", 0.0),
                    rotationDeg = s.optDouble("rotationDeg", 0.0)
                )
            }

            return MotiBubbleRecipe(
                version = o.optString("version", "1.0"),
                id = o.optString("id", "custom"),
                name = o.optString("name").takeIf { it.isNotEmpty() },
                style = MotiStyle.fromRaw(o.optString("style")),
                shape = MotiShape.fromRaw(o.optString("shape")),
                cornerRadius = o.optDouble("cornerRadius", 22.0),
                palette = o.optString("palette").takeIf { it.isNotEmpty() },
                fill = MotiFill(
                    type = MotiFillType.fromRaw(fillObj.optString("type")),
                    color = fillObj.optString("color", "#FFF6F9"),
                    colorEnd = fillObj.optString("colorEnd").takeIf { it.isNotEmpty() },
                    opacity = fillObj.optDouble("opacity", 1.0),
                    softShadow = fillObj.optBoolean("softShadow", true)
                ),
                border = MotiBorder(
                    enabled = borderObj.optBoolean("enabled", true),
                    width = borderObj.optDouble("width", 1.8),
                    color = borderObj.optString("color", "#F3B6C8"),
                    colorEnd = borderObj.optString("colorEnd").takeIf { it.isNotEmpty() },
                    style = MotiBorderStyle.fromRaw(borderObj.optString("style"))
                ),
                textColor = o.optString("textColor").takeIf { it.isNotEmpty() },
                charms = charmsObj?.let {
                    MotiCharms(
                        topLeft = parseSlot("topLeft"),
                        topRight = parseSlot("topRight"),
                        bottomLeft = parseSlot("bottomLeft"),
                        bottomRight = parseSlot("bottomRight")
                    )
                },
                motion = MotiMotionConfig(
                    entrance = MotiEntrance.fromRaw(motionObj.optString("entrance")),
                    bubbleIdle = MotiBubbleIdle.fromRaw(motionObj.optString("bubbleIdle")),
                    charmIdle = MotiCharmIdle.fromRaw(motionObj.optString("charmIdle")),
                    tap = MotiTapEffect.fromRaw(motionObj.optString("tap")),
                    speed = motionObj.optDouble("speed", 1.0),
                    intensity = motionObj.optDouble("intensity", 1.0)
                ),
                performance = MotiPerformanceConfig(
                    mode = MotiPerformanceMode.fromRaw(perfObj.optString("mode")),
                    pauseOffscreen = perfObj.optBoolean("pauseOffscreen", true),
                    respectReducedMotion = perfObj.optBoolean("respectReducedMotion", true),
                    maxActiveInList = perfObj.optInt("maxActiveInList", 6)
                )
            )
        }
    }
}
