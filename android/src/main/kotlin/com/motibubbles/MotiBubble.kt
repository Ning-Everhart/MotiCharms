package com.motibubbles

import android.annotation.SuppressLint
import android.graphics.Color as AndroidColor
import android.provider.Settings
import android.view.View
import android.webkit.WebView
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableDoubleStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin

/**
 * Lightweight, hardware-composited animated chat bubble for Jetpack Compose.
 * Shares exact 100-charm assets and deterministic motion math with iOS MotiBubbleView.swift and Web.
 */
@Composable
fun MotiBubble(
    recipe: MotiBubbleRecipe,
    pack: MotiMotionPack? = null,
    catalog: MotiCharmCatalog? = null,
    modifier: Modifier = Modifier,
    isOutgoing: Boolean = false,
    isActive: Boolean = true,
    content: @Composable BoxScope.() -> Unit
) {
    val context = LocalContext.current
    val resolvedCatalog = remember(context, catalog) {
        catalog ?: runCatching { MotiCharmCatalog.fromAsset(context) }.getOrNull()
    }
    val systemReducedMotion = remember(context) {
        try {
            Settings.Global.getFloat(context.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f
        } catch (_: Throwable) {
            false
        }
    }
    val effectiveReduced = recipe.performance.respectReducedMotion && systemReducedMotion

    var timeSec by remember { mutableDoubleStateOf(0.0) }
    var entranceAgeSec by remember { mutableDoubleStateOf(0.0) }
    var entranceDone by remember { mutableStateOf(false) }
    var tapCounter by remember { mutableIntStateOf(0) }
    var tapStartNanos by remember { mutableStateOf<Long?>(null) }
    var tapAgeSec by remember { mutableStateOf<Double?>(null) }

    val targetFps = recipe.performance.mode.targetFPS
    val minFrameDeltaSec = if (targetFps > 0.0) 1.0 / targetFps else 1.0 / 30.0
    val isEco = recipe.performance.mode == MotiPerformanceMode.ECO

    LaunchedEffect(isActive, recipe.performance.mode, effectiveReduced, tapCounter) {
        if (!isActive || effectiveReduced) {
            entranceAgeSec = 1.0
            entranceDone = true
            tapAgeSec = null
            return@LaunchedEffect
        }
        val activeTapStart = tapStartNanos
        if (isEco && entranceDone && activeTapStart == null) {
            return@LaunchedEffect
        }
        var loopStartNanos = -1L
        var lastEmitSec = -1.0
        val baseTimeSec = timeSec
        val baseEntranceAgeSec = entranceAgeSec
        while (true) {
            val frameNanos = withFrameNanos { it }
            if (loopStartNanos < 0L) loopStartNanos = frameNanos
            val loopElapsed = (frameNanos - loopStartNanos) / 1_000_000_000.0
            val currentTapAge = activeTapStart?.let { (frameNanos - it) / 1_000_000_000.0 }
            val tapActive = currentTapAge != null && currentTapAge < 0.65 && recipe.motion.tap != MotiTapEffect.NONE
            val currentEntrance = (baseEntranceAgeSec + loopElapsed).coerceAtMost(1.0)
            val entranceActive = !entranceDone && currentEntrance < 0.55

            if (lastEmitSec < 0.0 || loopElapsed - lastEmitSec >= minFrameDeltaSec) {
                timeSec = baseTimeSec + loopElapsed
                if (!entranceDone) {
                    entranceAgeSec = currentEntrance
                    if (currentEntrance >= 0.55) entranceDone = true
                }
                tapAgeSec = if (tapActive) currentTapAge else null
                lastEmitSec = loopElapsed
            }

            if (isEco && !tapActive && !entranceActive) {
                tapAgeSec = null
                if (activeTapStart != null && tapStartNanos == activeTapStart) {
                    tapStartNanos = null
                }
                break
            }
        }
    }

    val state = MotiMotionEngine.evaluateBubble(
        recipe = recipe,
        timeSec = timeSec,
        entranceAgeSec = entranceAgeSec,
        tapAgeSec = tapAgeSec,
        isOutgoing = isOutgoing,
        reducedMotion = effectiveReduced
    )

    val padTop = if (recipe.shape == MotiShape.CAT || recipe.shape == MotiShape.BEAR || recipe.shape == MotiShape.BUNNY) 16.dp else 12.dp
    val cornerRadDp = recipe.cornerRadius.dp

    Box(
        modifier = modifier
            .graphicsLayer {
                translationX = state.transform.tx.toFloat() * density
                translationY = state.transform.ty.toFloat() * density
                scaleX = state.transform.scaleX.toFloat()
                scaleY = state.transform.scaleY.toFloat()
                rotationZ = state.transform.rotationDeg.toFloat()
                alpha = state.transform.opacity.toFloat().coerceIn(0f, 1f)
            }
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = null
            ) {
                if (isActive && !effectiveReduced && recipe.motion.tap != MotiTapEffect.NONE) {
                    tapStartNanos = System.nanoTime()
                    tapAgeSec = 0.0
                    tapCounter += 1
                }
            }
    ) {
        Box(
            modifier = Modifier
                .drawBehind {
                    val radiusPx = cornerRadDp.toPx()
                    val fillColor = parseMotiColor(recipe.fill.color, recipe.fill.opacity.toFloat())
                    val fillEnd = parseMotiColor(recipe.fill.colorEnd ?: recipe.fill.color, recipe.fill.opacity.toFloat())
                    val borderColor = parseMotiColor(recipe.border.color)
                    val borderWidthPx = recipe.border.width.dp.toPx()

                    // Cat ears when shape == CAT
                    if (recipe.shape == MotiShape.CAT) {
                        val earL = Path().apply {
                            moveTo(14.dp.toPx(), 12.dp.toPx())
                            lineTo(20.dp.toPx(), -8.dp.toPx())
                            lineTo(34.dp.toPx(), 8.dp.toPx())
                            close()
                        }
                        withTransform({
                            rotate(state.earLeftDeg.toFloat(), pivot = Offset(22.dp.toPx(), 10.dp.toPx()))
                        }) {
                            drawPath(earL, color = fillColor)
                            if (recipe.border.enabled && borderWidthPx > 0f) {
                                drawPath(earL, color = borderColor, style = Stroke(width = borderWidthPx, cap = StrokeCap.Round, join = StrokeJoin.Round))
                            }
                        }

                        val earR = Path().apply {
                            moveTo(size.width - 14.dp.toPx(), 12.dp.toPx())
                            lineTo(size.width - 20.dp.toPx(), -8.dp.toPx())
                            lineTo(size.width - 34.dp.toPx(), 8.dp.toPx())
                            close()
                        }
                        withTransform({
                            rotate(state.earRightDeg.toFloat(), pivot = Offset(size.width - 22.dp.toPx(), 10.dp.toPx()))
                        }) {
                            drawPath(earR, color = fillColor)
                            if (recipe.border.enabled && borderWidthPx > 0f) {
                                drawPath(earR, color = borderColor, style = Stroke(width = borderWidthPx, cap = StrokeCap.Round, join = StrokeJoin.Round))
                            }
                        }
                    }

                    val bubblePath = buildMotiBubblePath(recipe.shape, size.width, size.height, radiusPx)
                    val isCustomShape = recipe.shape == MotiShape.TICKET || recipe.shape == MotiShape.CLOUD || recipe.shape == MotiShape.PIXEL

                    // Bubble body fill (with 3D jelly depth when fill.type == GLASS or style == JELLY_GLASS)
                    val isJelly = recipe.fill.type == MotiFillType.GLASS || recipe.style == MotiStyle.JELLY_GLASS
                    if (isJelly) {
                        withTransform({ translate(left = 0f, top = 3.2.dp.toPx()) }) {
                            drawPath(bubblePath, color = borderColor.copy(alpha = 0.34f))
                        }
                        drawPath(
                            path = bubblePath,
                            brush = Brush.linearGradient(
                                colors = listOf(
                                    Color.White.copy(alpha = 0.95f * recipe.fill.opacity.toFloat()),
                                    fillColor.copy(alpha = 0.92f * recipe.fill.opacity.toFloat()),
                                    fillEnd.copy(alpha = 0.96f * recipe.fill.opacity.toFloat()),
                                    borderColor.copy(alpha = 0.88f * recipe.fill.opacity.toFloat())
                                )
                            )
                        )
                        clipPath(bubblePath) {
                            // Top specular gloss band
                            val topH = max(12.dp.toPx(), size.height * 0.44f)
                            drawRoundRect(
                                brush = Brush.verticalGradient(
                                    colors = listOf(Color.White.copy(alpha = 0.75f), Color.White.copy(alpha = 0.20f), Color.Transparent),
                                    startY = 2.dp.toPx(),
                                    endY = 2.dp.toPx() + topH
                                ),
                                topLeft = Offset(4.dp.toPx(), 2.dp.toPx()),
                                size = Size(max(0f, size.width - 8.dp.toPx()), topH),
                                cornerRadius = CornerRadius(max(4f, radiusPx - 2.dp.toPx()), max(4f, radiusPx - 2.dp.toPx()))
                            )
                            // Top-left specular droplet
                            val pillW = min(30.dp.toPx(), size.width * 0.22f)
                            withTransform({ rotate(-8f, pivot = Offset(14.dp.toPx() + pillW * 0.5f, 7.dp.toPx())) }) {
                                drawOval(
                                    color = Color.White.copy(alpha = 0.80f),
                                    topLeft = Offset(14.dp.toPx(), 4.5.dp.toPx()),
                                    size = Size(pillW, 5.5.dp.toPx())
                                )
                            }
                            drawCircle(
                                color = Color.White.copy(alpha = 0.88f),
                                radius = 2.1.dp.toPx(),
                                center = Offset(14.dp.toPx() + pillW + 6.dp.toPx(), 6.8.dp.toPx())
                            )
                            // Bottom caustic rim
                            val botH = max(7.dp.toPx(), size.height * 0.22f)
                            drawOval(
                                brush = Brush.verticalGradient(
                                    colors = listOf(Color.Transparent, Color.White.copy(alpha = 0.58f)),
                                    startY = size.height - botH - 2.dp.toPx(),
                                    endY = size.height - 2.dp.toPx()
                                ),
                                topLeft = Offset(12.dp.toPx(), size.height - botH - 2.dp.toPx()),
                                size = Size(max(0f, size.width - 24.dp.toPx()), botH)
                            )
                        }
                        // Inner crisp white rim
                        if (!isCustomShape) {
                            val insetPx = 1.5.dp.toPx()
                            drawRoundRect(
                                color = Color.White.copy(alpha = 0.58f),
                                topLeft = Offset(insetPx, insetPx),
                                size = Size(max(0f, size.width - insetPx * 2f), max(0f, size.height - insetPx * 2f)),
                                cornerRadius = CornerRadius(max(2f, radiusPx - insetPx), max(2f, radiusPx - insetPx)),
                                style = Stroke(width = 1.5.dp.toPx())
                            )
                        } else {
                            drawPath(bubblePath, color = Color.White.copy(alpha = 0.48f), style = Stroke(width = 1.2.dp.toPx()))
                        }
                    } else if (recipe.fill.type == MotiFillType.SOLID) {
                        drawPath(bubblePath, color = fillColor)
                    } else {
                        drawPath(bubblePath, brush = Brush.linearGradient(listOf(fillColor, fillEnd)))
                    }

                    // Shimmer sheen
                    if (recipe.motion.bubbleIdle == MotiBubbleIdle.SHIMMER_SHEEN && state.shimmerProgress > -0.35 && state.shimmerProgress < 1.35) {
                        val sheenW = size.width * 0.42f
                        val startX = (size.width * state.shimmerProgress).toFloat()
                        clipPath(bubblePath) {
                            drawRect(
                                brush = Brush.horizontalGradient(
                                    colors = listOf(Color.Transparent, Color.White.copy(alpha = 0.42f), Color.Transparent),
                                    startX = startX,
                                    endX = startX + sheenW
                                )
                            )
                        }
                    }

                    // Border
                    if (recipe.border.enabled && borderWidthPx > 0f) {
                        val dashEffect = when (recipe.border.style) {
                            MotiBorderStyle.DASHED -> PathEffect.dashPathEffect(floatArrayOf(6.dp.toPx(), 5.dp.toPx()), state.dashPhase.dp.toPx())
                            MotiBorderStyle.DOTTED -> PathEffect.dashPathEffect(floatArrayOf(1.5.dp.toPx(), 5.dp.toPx()), state.dashPhase.dp.toPx())
                            else -> null
                        }
                        drawPath(
                            path = bubblePath,
                            color = borderColor,
                            style = Stroke(width = borderWidthPx, cap = StrokeCap.Round, join = StrokeJoin.Round, pathEffect = dashEffect)
                        )
                    }

                    // Tap sparkle burst
                    if (state.tapBurstProgress > 0.0 && state.tapBurstProgress < 1.0) {
                        val p = state.tapBurstProgress
                        val alpha = (1.0 - p).toFloat().coerceIn(0f, 1f)
                        val spread = (14.0 + p * 24.0).dp.toPx()
                        val angles = doubleArrayOf(-0.7, -2.4, 0.55, 2.55)
                        for (idx in angles.indices) {
                            val ang = angles[idx]
                            val cx = size.width * 0.5f + (cos(ang) * spread * if (idx % 2 == 0) 1.1 else 0.85).toFloat()
                            val cy = size.height * 0.5f + (sin(ang) * spread).toFloat()
                            val r = max(1.5, 4.0 * (1.0 - p * 0.5)).dp.toPx()
                            drawCircle(color = borderColor.copy(alpha = alpha), radius = r, center = Offset(cx, cy))
                        }
                    }
                }
                .padding(start = 16.dp, end = 16.dp, top = padTop, bottom = 12.dp),
            content = content
        )

        // Four corner charms
        MotiCornerCharm(recipe.charms?.topLeft, pack, resolvedCatalog, recipe, Alignment.TopStart, -14f, -16f, timeSec, tapAgeSec, tapCounter, 0.0, isActive, effectiveReduced)
        MotiCornerCharm(recipe.charms?.topRight, pack, resolvedCatalog, recipe, Alignment.TopEnd, 14f, -16f, timeSec, tapAgeSec, tapCounter, 0.7, isActive, effectiveReduced)
        MotiCornerCharm(recipe.charms?.bottomLeft, pack, resolvedCatalog, recipe, Alignment.BottomStart, -14f, 14f, timeSec, tapAgeSec, tapCounter, 1.3, isActive, effectiveReduced)
        MotiCornerCharm(recipe.charms?.bottomRight, pack, resolvedCatalog, recipe, Alignment.BottomEnd, 14f, 14f, timeSec, tapAgeSec, tapCounter, 1.9, isActive, effectiveReduced)
    }
}

@Composable
private fun BoxScope.MotiCornerCharm(
    slot: MotiCharmSlot?,
    pack: MotiMotionPack?,
    catalog: MotiCharmCatalog?,
    recipe: MotiBubbleRecipe,
    alignment: Alignment,
    baseOffsetX: Float,
    baseOffsetY: Float,
    timeSec: Double,
    tapAgeSec: Double?,
    tapCounter: Int,
    phaseOffset: Double,
    isActive: Boolean,
    reducedMotion: Boolean
) {
    val activeSlot = slot ?: return
    val sizeDp = (46.0 * activeSlot.scale).dp
    val placementModifier = Modifier
        .align(alignment)
        .offset(x = (baseOffsetX + activeSlot.offsetX).dp, y = (baseOffsetY + activeSlot.offsetY).dp)
        .graphicsLayer { rotationZ = activeSlot.rotationDeg.toFloat() }
        .size(sizeDp)

    if (catalog?.contains(activeSlot.id) == true) {
        MotiLiveCharmWebView(
            charmId = activeSlot.id,
            palette = recipe.palette ?: "sakura",
            performanceMode = recipe.performance.mode,
            isActive = isActive,
            reducedMotion = reducedMotion,
            tapEnabled = recipe.motion.tap != MotiTapEffect.NONE,
            tapCounter = tapCounter,
            modifier = placementModifier
        )
        return
    }

    val asset = pack?.charms?.get(activeSlot.id)
    if (asset == null) {
        // Explicit fallback indicator for unknown charm IDs
        Canvas(modifier = placementModifier) {
            val strokeColor = parseMotiColor("#9E8D93", 0.55f)
            drawCircle(
                color = strokeColor,
                radius = min(size.width, size.height) * 0.36f,
                style = Stroke(
                    width = 1.5.dp.toPx(),
                    pathEffect = PathEffect.dashPathEffect(floatArrayOf(3.dp.toPx(), 3.dp.toPx()), 0f)
                )
            )
        }
        return
    }

    Canvas(modifier = placementModifier) {
        val scale = min(size.width, size.height) / 48f
        val primary = activeSlot.primaryColor ?: asset.defaultPrimary
        val accent = activeSlot.accentColor ?: asset.defaultAccent
        val stroke = activeSlot.strokeColor ?: asset.defaultStroke

        fun resolveHex(key: String): String = when (key) {
            "primary" -> primary
            "accent" -> accent
            "stroke" -> stroke
            else -> key
        }

        for (layer in asset.layers) {
            val tr = MotiMotionEngine.evaluateCharmLayer(
                motionChannel = layer.motion,
                recipe = recipe,
                timeSec = timeSec,
                tapAgeSec = tapAgeSec,
                phaseOffset = phaseOffset,
                reducedMotion = reducedMotion
            )
            val px = layer.pivotX * scale
            val py = layer.pivotY * scale
            withTransform({
                translate(left = (tr.tx * scale).toFloat(), top = (tr.ty * scale).toFloat())
                rotate(degrees = tr.rotationDeg.toFloat(), pivot = Offset(px, py))
                scale(scaleX = tr.scaleX.toFloat(), scaleY = tr.scaleY.toFloat(), pivot = Offset(px, py))
            }) {
                for (prim in layer.primitives) {
                    val itemAlpha = (prim.opacity * tr.opacity.toFloat()).coerceIn(0f, 1f)
                    val path = when (prim.type) {
                        "path" -> MotiSvgPathParser.parse(prim.d ?: "").apply {
                            // scale coordinates from 48x48 viewBox to canvas px
                        }
                        else -> null
                    }

                    withTransform({ scale(scaleX = scale, scaleY = scale, pivot = Offset.Zero) }) {
                        when (prim.type) {
                            "path" -> if (path != null) {
                                prim.fill?.let { drawPath(path, color = parseMotiColor(resolveHex(it), itemAlpha)) }
                                prim.stroke?.let {
                                    drawPath(
                                        path,
                                        color = parseMotiColor(resolveHex(it), itemAlpha),
                                        style = Stroke(width = prim.strokeWidth, cap = StrokeCap.Round, join = StrokeJoin.Round)
                                    )
                                }
                            }
                            "circle" -> {
                                val c = Offset(prim.cx, prim.cy)
                                prim.fill?.let { drawCircle(color = parseMotiColor(resolveHex(it), itemAlpha), radius = prim.r, center = c) }
                                prim.stroke?.let {
                                    drawCircle(
                                        color = parseMotiColor(resolveHex(it), itemAlpha),
                                        radius = prim.r,
                                        center = c,
                                        style = Stroke(width = prim.strokeWidth)
                                    )
                                }
                            }
                            "ellipse" -> {
                                val topLeft = Offset(prim.cx - prim.rx, prim.cy - prim.ry)
                                val sz = Size(prim.rx * 2f, prim.ry * 2f)
                                prim.fill?.let { drawOval(color = parseMotiColor(resolveHex(it), itemAlpha), topLeft = topLeft, size = sz) }
                                prim.stroke?.let {
                                    drawOval(
                                        color = parseMotiColor(resolveHex(it), itemAlpha),
                                        topLeft = topLeft,
                                        size = sz,
                                        style = Stroke(width = prim.strokeWidth)
                                    )
                                }
                            }
                            "rect" -> {
                                val topLeft = Offset(prim.x, prim.y)
                                val sz = Size(prim.width, prim.height)
                                prim.fill?.let { drawRect(color = parseMotiColor(resolveHex(it), itemAlpha), topLeft = topLeft, size = sz) }
                                prim.stroke?.let {
                                    drawRect(
                                        color = parseMotiColor(resolveHex(it), itemAlpha),
                                        topLeft = topLeft,
                                        size = sz,
                                        style = Stroke(width = prim.strokeWidth)
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
private fun MotiLiveCharmWebView(
    charmId: String,
    palette: String,
    performanceMode: MotiPerformanceMode,
    isActive: Boolean,
    reducedMotion: Boolean,
    tapEnabled: Boolean = true,
    tapCounter: Int,
    modifier: Modifier = Modifier
) {
    val safeId = charmId.replace("'", "")
    val safePalette = palette.replace("'", "")
    val modeName = performanceMode.raw
    val lastTapRef = remember { mutableIntStateOf(tapCounter) }
    val loadedIdRef = remember { mutableStateOf("") }
    val lastStateRef = remember { mutableStateOf("") }

    AndroidView(
        modifier = modifier,
        factory = { context ->
            WebView(context).apply {
                setBackgroundColor(AndroidColor.TRANSPARENT)
                setLayerType(View.LAYER_TYPE_HARDWARE, null)
                isVerticalScrollBarEnabled = false
                isHorizontalScrollBarEnabled = false
                isFocusable = false
                isClickable = false
                settings.javaScriptEnabled = true
                settings.allowFileAccess = true
                settings.domStorageEnabled = false
            }
        },
        update = { webView ->
            val stateKey = "$safePalette|$modeName|$isActive|$reducedMotion|$tapEnabled"
            if (loadedIdRef.value != safeId) {
                loadedIdRef.value = safeId
                lastStateRef.value = stateKey
                val html = """
                    <!doctype html><html><head><meta charset="utf-8"><style>
                    html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:transparent;}
                    #c{width:100%;height:100%;display:flex;align-items:center;justify-content:center;pointer-events:none;}
                    #c svg{width:100%;height:100%;overflow:visible;display:block;}
                    </style></head><body><div id="c"></div>
                    <script src="moti-charms-100.js"></script>
                    <script>
                    (function(){
                      const host = document.getElementById('c');
                      let palette = '$safePalette';
                      let mode = '$modeName';
                      let active = ${if (isActive) "true" else "false"};
                      let reduced = ${if (reducedMotion) "true" else "false"};
                      let tapEnabled = ${if (tapEnabled) "true" else "false"};
                      let inst = null;
                      function mountPalette(p) {
                        palette = p || 'sakura';
                        if (!window.MotiCharms100 || !window.MotiCharms100.createCharm) return;
                        inst = window.MotiCharms100.createCharm('$safeId', palette);
                        if (!inst) return;
                        host.innerHTML = '';
                        host.appendChild(inst.svg);
                      }
                      mountPalette(palette);
                      if (!inst) return;
                      let localT = 0, tapStart = null, forceOnce = true, justEndedTap = false, lastTs = 0, lastDrawMs = -1, rafId = 0;
                      function render(ts) {
                        rafId = 0;
                        const nowMs = typeof ts === 'number' ? ts : performance.now();
                        const nowSec = nowMs * 0.001;
                        const minDeltaMs = mode === 'vivid' ? 16 : 33;
                        const isEco = mode === 'eco';
                        let tapAge = (tapStart != null && tapEnabled) ? (nowSec - tapStart) : null;
                        if (tapAge != null && tapAge >= 3.6) {
                          tapStart = null;
                          tapAge = null;
                          justEndedTap = true;
                        }
                        if (!active) {
                          if (tapStart != null) { tapStart = null; inst.animate(localT, null); }
                          lastTs = nowSec;
                          return;
                        }
                        if (reduced) {
                          tapStart = null;
                          if (forceOnce) { inst.animate(0, null); forceOnce = false; }
                          lastTs = nowSec;
                          return;
                        }
                        if (isEco && tapAge == null) {
                          if (justEndedTap || forceOnce) {
                            inst.animate(localT, null);
                            justEndedTap = false;
                            forceOnce = false;
                          }
                          lastTs = nowSec;
                          return;
                        }
                        if (lastDrawMs >= 0 && (nowMs - lastDrawMs) < minDeltaMs && !forceOnce && !justEndedTap) {
                          rafId = requestAnimationFrame(render);
                          return;
                        }
                        const dt = lastTs ? Math.min(0.1, Math.max(0.001, nowSec - lastTs)) : (minDeltaMs * 0.001);
                        lastTs = nowSec;
                        lastDrawMs = nowMs;
                        localT += dt;
                        inst.animate(localT, tapAge);
                        forceOnce = false;
                        justEndedTap = false;
                        rafId = requestAnimationFrame(render);
                      }
                      function schedule() { if (!rafId) rafId = requestAnimationFrame(render); }
                      window.__motiSetState = function(p, m, a, r, te) {
                        const nextP = p || 'sakura';
                        const nextTe = te !== false;
                        if (nextP === palette && m === mode && a === active && r === reduced && nextTe === tapEnabled) return;
                        const wasPaused = !active || reduced || (mode === 'eco' && tapStart == null);
                        if (nextP !== palette) mountPalette(nextP);
                        mode = m; active = a; reduced = r; tapEnabled = nextTe;
                        if (!active || reduced) {
                          if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
                          tapStart = null;
                          if (inst) inst.animate(reduced ? 0 : localT, null);
                          return;
                        }
                        if (wasPaused) lastTs = 0;
                        forceOnce = true;
                        schedule();
                      };
                      window.__motiTriggerTap = function() {
                        if (!active || reduced || !tapEnabled || !inst) return;
                        if (tapStart != null) inst.animate(localT, null);
                        tapStart = performance.now() * 0.001;
                        lastTs = tapStart;
                        schedule();
                      };
                      inst.animate(0, null);
                      if (active && !reduced && mode !== 'eco') schedule();
                    })();
                    </script></body></html>
                """.trimIndent()
                webView.loadDataWithBaseURL("file:///android_asset/moti/", html, "text/html", "UTF-8", null)
            } else if (lastStateRef.value != stateKey) {
                lastStateRef.value = stateKey
                webView.evaluateJavascript(
                    "window.__motiSetState && window.__motiSetState('$safePalette','$modeName',${if (isActive) "true" else "false"},${if (reducedMotion) "true" else "false"},${if (tapEnabled) "true" else "false"});",
                    null
                )
            }
            if (tapCounter != lastTapRef.intValue) {
                lastTapRef.intValue = tapCounter
                if (isActive && !reducedMotion && tapEnabled) {
                    webView.evaluateJavascript("window.__motiTriggerTap && window.__motiTriggerTap();", null)
                }
            }
        }
    )
}
