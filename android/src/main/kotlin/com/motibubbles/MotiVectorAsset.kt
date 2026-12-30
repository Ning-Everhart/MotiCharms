package com.motibubbles

import android.content.Context
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathOperation
import org.json.JSONObject
import kotlin.math.min

data class MotiCharmCatalogEntry(
    val id: String,
    val code: String,
    val name: String,
    val kind: String,
    val theme: String,
    val viewBox: String
)

class MotiCharmCatalog(
    val version: String,
    val count: Int,
    val charms: Map<String, MotiCharmCatalogEntry>
) {
    fun contains(id: String): Boolean = charms.containsKey(id)

    companion object {
        fun fromAsset(context: Context, assetPath: String = "moti/moti-catalog-100.json"): MotiCharmCatalog {
            val text = context.assets.open(assetPath).bufferedReader().use { it.readText() }
            return fromJson(text)
        }

        fun fromJson(json: String): MotiCharmCatalog {
            val root = JSONObject(json)
            val arr = root.optJSONArray("items") ?: root.optJSONArray("charms")
            val map = linkedMapOf<String, MotiCharmCatalogEntry>()
            if (arr != null) {
                for (i in 0 until arr.length()) {
                    val item = arr.getJSONObject(i)
                    val id = item.optString("id")
                    if (id.isNotEmpty()) {
                        map[id] = MotiCharmCatalogEntry(
                            id = id,
                            code = item.optString("num").ifEmpty { item.optString("code") },
                            name = item.optString("name"),
                            kind = item.optString("group").ifEmpty { item.optString("kind") },
                            theme = item.optString("category").ifEmpty { item.optString("theme") },
                            viewBox = item.optString("viewBox", "0 0 112 104")
                        )
                    }
                }
            }
            if (map.isEmpty()) {
                throw IllegalStateException("MotiCharmCatalog parsed 0 items from catalog JSON")
            }
            return MotiCharmCatalog(
                version = root.optString("version", "1.0"),
                count = root.optInt("total", root.optInt("count", map.size)),
                charms = map
            )
        }
    }
}

fun buildMotiBubblePath(
    shape: MotiShape,
    width: Float,
    height: Float,
    cornerRadius: Float
): Path {
    val w = width.coerceAtLeast(1f)
    val h = height.coerceAtLeast(1f)
    val r = min(cornerRadius, min(w, h) * 0.5f)
    return when (shape) {
        MotiShape.PIXEL -> Path().apply {
            addRoundRect(RoundRect(Rect(0f, 0f, w, h), CornerRadius(4f, 4f)))
        }
        MotiShape.TICKET -> {
            val base = Path().apply {
                addRoundRect(RoundRect(Rect(0f, 0f, w, h), CornerRadius(r * 0.65f, r * 0.65f)))
            }
            val notchR = min(8f, h * 0.2f)
            val leftNotch = Path().apply {
                addOval(Rect(-notchR, h * 0.5f - notchR, notchR, h * 0.5f + notchR))
            }
            val rightNotch = Path().apply {
                addOval(Rect(w - notchR, h * 0.5f - notchR, w + notchR, h * 0.5f + notchR))
            }
            val afterLeft = Path().apply { op(base, leftNotch, PathOperation.Difference) }
            Path().apply { op(afterLeft, rightNotch, PathOperation.Difference) }
        }
        MotiShape.CLOUD -> {
            val inset = min(6f, min(w, h) * 0.12f)
            val left = inset
            val right = w - inset
            val top = inset
            val bottom = h - inset
            val midX = w * 0.5f
            val midY = h * 0.5f
            Path().apply {
                moveTo(left + (right - left) * 0.18f, top)
                quadraticBezierTo(left + (right - left) * 0.34f, top - inset * 0.95f, midX, top - inset * 0.2f)
                quadraticBezierTo(left + (right - left) * 0.68f, top - inset * 0.95f, right - (right - left) * 0.16f, top)
                quadraticBezierTo(right + inset * 0.85f, top + (bottom - top) * 0.18f, right, midY)
                quadraticBezierTo(right + inset * 0.85f, bottom - (bottom - top) * 0.16f, right - (right - left) * 0.16f, bottom)
                quadraticBezierTo(left + (right - left) * 0.66f, bottom + inset * 0.85f, midX, bottom + inset * 0.15f)
                quadraticBezierTo(left + (right - left) * 0.34f, bottom + inset * 0.85f, left + (right - left) * 0.18f, bottom)
                quadraticBezierTo(left - inset * 0.85f, bottom - (bottom - top) * 0.16f, left, midY)
                quadraticBezierTo(left - inset * 0.85f, top + (bottom - top) * 0.18f, left + (right - left) * 0.18f, top)
                close()
            }
        }
        else -> Path().apply {
            addRoundRect(RoundRect(Rect(0f, 0f, w, h), CornerRadius(r, r)))
        }
    }
}

data class MotiVectorPrimitive(
    val type: String,
    val d: String? = null,
    val cx: Float = 24f,
    val cy: Float = 24f,
    val r: Float = 4f,
    val rx: Float = 6f,
    val ry: Float = 4f,
    val x: Float = 0f,
    val y: Float = 0f,
    val width: Float = 4f,
    val height: Float = 4f,
    val fill: String? = null,
    val stroke: String? = null,
    val strokeWidth: Float = 1.6f,
    val opacity: Float = 1f
)

data class MotiVectorLayer(
    val id: String,
    val role: String,
    val pivotX: Float,
    val pivotY: Float,
    val motion: String,
    val primitives: List<MotiVectorPrimitive>
)

data class MotiCharmAsset(
    val name: String,
    val style: String,
    val defaultPrimary: String,
    val defaultAccent: String,
    val defaultStroke: String,
    val layers: List<MotiVectorLayer>
)

class MotiMotionPack(val version: String, val charms: Map<String, MotiCharmAsset>) {
    companion object {
        fun fromAsset(context: Context, assetPath: String = "moti/motion-pack.json"): MotiMotionPack {
            val text = context.assets.open(assetPath).bufferedReader().use { it.readText() }
            return fromJson(text)
        }

        fun fromJson(json: String): MotiMotionPack {
            val root = JSONObject(json)
            val charmsObj = root.optJSONObject("charms") ?: JSONObject()
            val map = mutableMapOf<String, MotiCharmAsset>()
            val keys = charmsObj.keys()
            while (keys.hasNext()) {
                val id = keys.next()
                val c = charmsObj.getJSONObject(id)
                val colors = c.getJSONObject("defaultColors")
                val layersJson = c.getJSONArray("layers")
                val layers = mutableListOf<MotiVectorLayer>()
                for (i in 0 until layersJson.length()) {
                    val l = layersJson.getJSONObject(i)
                    val pivot = l.optJSONArray("pivot")
                    val px = pivot?.optDouble(0, 24.0)?.toFloat() ?: 24f
                    val py = pivot?.optDouble(1, 24.0)?.toFloat() ?: 24f
                    val primsJson = l.getJSONArray("primitives")
                    val prims = mutableListOf<MotiVectorPrimitive>()
                    for (j in 0 until primsJson.length()) {
                        val p = primsJson.getJSONObject(j)
                        prims.add(
                            MotiVectorPrimitive(
                                type = p.getString("type"),
                                d = p.optString("d").takeIf { it.isNotEmpty() },
                                cx = p.optDouble("cx", 24.0).toFloat(),
                                cy = p.optDouble("cy", 24.0).toFloat(),
                                r = p.optDouble("r", 4.0).toFloat(),
                                rx = p.optDouble("rx", 6.0).toFloat(),
                                ry = p.optDouble("ry", 4.0).toFloat(),
                                x = p.optDouble("x", 0.0).toFloat(),
                                y = p.optDouble("y", 0.0).toFloat(),
                                width = p.optDouble("width", 4.0).toFloat(),
                                height = p.optDouble("height", 4.0).toFloat(),
                                fill = p.optString("fill").takeIf { it.isNotEmpty() },
                                stroke = p.optString("stroke").takeIf { it.isNotEmpty() },
                                strokeWidth = p.optDouble("strokeWidth", 1.6).toFloat(),
                                opacity = p.optDouble("opacity", 1.0).toFloat()
                            )
                        )
                    }
                    layers.add(MotiVectorLayer(l.getString("id"), l.getString("role"), px, py, l.getString("motion"), prims))
                }
                map[id] = MotiCharmAsset(
                    name = c.getString("name"),
                    style = c.getString("style"),
                    defaultPrimary = colors.getString("primary"),
                    defaultAccent = colors.getString("accent"),
                    defaultStroke = colors.getString("stroke"),
                    layers = layers
                )
            }
            return MotiMotionPack(root.optString("version", "1.0"), map)
        }
    }
}

object MotiSvgPathParser {
    fun parse(d: String): Path {
        val path = Path()
        val tokens = tokenize(d)
        var i = 0
        var cmd = 'M'
        while (i < tokens.size) {
            val tok = tokens[i]
            if (tok.length == 1 && tok[0].isLetter()) {
                cmd = tok[0]
                i++
                if (cmd == 'Z' || cmd == 'z') path.close()
                continue
            }
            when (cmd) {
                'M' -> if (i + 1 < tokens.size) {
                    path.moveTo(tokens[i].toFloat(), tokens[i + 1].toFloat())
                    i += 2; cmd = 'L'
                } else i++
                'L' -> if (i + 1 < tokens.size) {
                    path.lineTo(tokens[i].toFloat(), tokens[i + 1].toFloat())
                    i += 2
                } else i++
                'Q' -> if (i + 3 < tokens.size) {
                    path.quadraticBezierTo(
                        tokens[i].toFloat(), tokens[i + 1].toFloat(),
                        tokens[i + 2].toFloat(), tokens[i + 3].toFloat()
                    )
                    i += 4
                } else i++
                'C' -> if (i + 5 < tokens.size) {
                    path.cubicTo(
                        tokens[i].toFloat(), tokens[i + 1].toFloat(),
                        tokens[i + 2].toFloat(), tokens[i + 3].toFloat(),
                        tokens[i + 4].toFloat(), tokens[i + 5].toFloat()
                    )
                    i += 6
                } else i++
                else -> i++
            }
        }
        return path
    }

    private fun tokenize(d: String): List<String> {
        val out = mutableListOf<String>()
        val buf = StringBuilder()
        for (ch in d) {
            when {
                ch.isLetter() -> {
                    if (buf.isNotEmpty()) { out.add(buf.toString()); buf.clear() }
                    out.add(ch.toString())
                }
                ch == ',' || ch.isWhitespace() -> {
                    if (buf.isNotEmpty()) { out.add(buf.toString()); buf.clear() }
                }
                ch == '-' && buf.isNotEmpty() -> {
                    out.add(buf.toString()); buf.clear(); buf.append('-')
                }
                else -> buf.append(ch)
            }
        }
        if (buf.isNotEmpty()) out.add(buf.toString())
        return out
    }
}

fun parseMotiColor(hex: String, alpha: Float = 1f): Color {
    val clean = hex.removePrefix("#")
    val value = clean.toLongOrNull(16) ?: 0xFFFFFFFFL
    return when (clean.length) {
        6 -> Color(
            red = ((value shr 16) and 0xFF).toInt(),
            green = ((value shr 8) and 0xFF).toInt(),
            blue = (value and 0xFF).toInt(),
            alpha = (alpha * 255f).toInt().coerceIn(0, 255)
        )
        8 -> Color(
            red = ((value shr 24) and 0xFF).toInt(),
            green = ((value shr 16) and 0xFF).toInt(),
            blue = ((value shr 8) and 0xFF).toInt(),
            alpha = (((value and 0xFF) / 255f) * alpha * 255f).toInt().coerceIn(0, 255)
        )
        else -> Color.White
    }
}
