import SwiftUI
import WebKit

/// Lightweight, GPU-friendly animated chat bubble view for SwiftUI.
/// Renders all 100 MotiCharms live charms via the bundled offline shared charm engine,
/// and falls back to native SwiftUI Canvas for legacy 7-charm motion-pack.json assets.
public struct MotiBubbleView<Content: View>: View {
    public let recipe: MotiBubbleRecipe
    public let isOutgoing: Bool
    public let isActive: Bool
    public let content: () -> Content

    @Environment(\.accessibilityReduceMotion) private var systemReduceMotion
    @State private var appearedAt: Date = Date()
    @State private var lastTapAt: Date? = nil
    @State private var tapSequence: Int = 0
    @State private var isVisible: Bool = true
    @State private var ecoWakeActive: Bool = false
    @State private var ecoWakeWorkItem: DispatchWorkItem? = nil

    public init(
        recipe: MotiBubbleRecipe,
        isOutgoing: Bool = false,
        isActive: Bool = true,
        @ViewBuilder content: @escaping () -> Content
    ) {
        self.recipe = recipe
        self.isOutgoing = isOutgoing
        self.isActive = isActive
        self.content = content
    }

    private var effectiveReducedMotion: Bool {
        recipe.performance.respectReducedMotion && systemReduceMotion
    }

    private var effectivelyActive: Bool {
        isActive && (!recipe.performance.pauseOffscreen || isVisible) && !effectiveReducedMotion
    }

    private var tapEnabled: Bool {
        recipe.motion.tap != .none
    }

    private var needsBubbleTimeline: Bool {
        guard effectivelyActive else { return false }
        if recipe.performance.mode == .eco {
            return ecoWakeActive
        }
        return recipe.motion.bubbleIdle != .none || ecoWakeActive
    }

    private func wakeBubbleTimeline(for duration: TimeInterval) {
        ecoWakeWorkItem?.cancel()
        ecoWakeActive = true
        let item = DispatchWorkItem {
            ecoWakeActive = false
        }
        ecoWakeWorkItem = item
        DispatchQueue.main.asyncAfter(deadline: .now() + duration, execute: item)
    }

    public var body: some View {
        let running = needsBubbleTimeline
        let cadence = max(1.0 / max(recipe.performance.mode.targetFPS, 30.0), 1.0 / 60.0)
        TimelineView(.animation(minimumInterval: cadence, paused: !running)) { timeline in
            bubbleStage(now: running ? timeline.date : appearedAt.addingTimeInterval(10.0))
        }
        .contentShape(Rectangle())
        .onTapGesture {
            guard effectivelyActive && tapEnabled else { return }
            lastTapAt = Date()
            tapSequence += 1
            wakeBubbleTimeline(for: 0.70)
        }
        .onAppear {
            isVisible = true
            appearedAt = Date()
            if effectivelyActive && recipe.motion.entrance != .none {
                wakeBubbleTimeline(for: 0.60)
            }
        }
        .onDisappear {
            isVisible = false
            ecoWakeWorkItem?.cancel()
            ecoWakeActive = false
        }
    }

    @ViewBuilder
    private func bubbleStage(now: Date) -> some View {
        let timeSec = needsBubbleTimeline ? now.timeIntervalSince(appearedAt) : 0.0
        let entranceAge = now.timeIntervalSince(appearedAt)
        let tapAge = lastTapAt.map { now.timeIntervalSince($0) }

        let state = MotiMotionEngine.evaluateBubble(
            recipe: recipe,
            timeSec: timeSec,
            entranceAgeSec: entranceAge,
            tapAgeSec: tapAge,
            isOutgoing: isOutgoing,
            reducedMotion: effectiveReducedMotion
        )

        ZStack {
            bubbleBody(state: state, timeSec: timeSec, tapAge: tapAge)
        }
        .scaleEffect(x: state.transform.scaleX, y: state.transform.scaleY)
        .rotationEffect(.degrees(state.transform.rotationDeg))
        .offset(x: state.transform.tx, y: state.transform.ty)
        .opacity(state.transform.opacity)
    }

    @ViewBuilder
    private func bubbleBody(state: MotiBubbleFrameState, timeSec: Double, tapAge: Double?) -> some View {
        let padTop: CGFloat = (recipe.shape == .cat || recipe.shape == .bear || recipe.shape == .bunny) ? 16 : 12
        let radius = CGFloat(recipe.cornerRadius)
        let shape = MotiBubbleShape(kind: recipe.shape, cornerRadius: radius)

        content()
            .foregroundColor(Color(motiHex: recipe.textColor ?? "#4A3E48"))
            .padding(.horizontal, 16)
            .padding(.top, padTop)
            .padding(.bottom, 12)
            .background(
                ZStack {
                    bubbleBackgroundShape(shape: shape, radius: radius, state: state)
                    if recipe.motion.bubbleIdle == .shimmerSheen && state.shimmerProgress > -0.35 && state.shimmerProgress < 1.35 {
                        GeometryReader { geo in
                            LinearGradient(
                                colors: [.clear, Color.white.opacity(0.45), .clear],
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            )
                            .frame(width: geo.size.width * 0.42)
                            .offset(x: geo.size.width * CGFloat(state.shimmerProgress))
                        }
                        .clipShape(shape)
                        .allowsHitTesting(false)
                    }
                }
            )
            .overlay(alignment: .topLeading) {
                charmOverlay(slot: recipe.charms?.topLeft, corner: .topLeading, timeSec: timeSec, tapAge: tapAge, phase: 0.0)
            }
            .overlay(alignment: .topTrailing) {
                charmOverlay(slot: recipe.charms?.topRight, corner: .topTrailing, timeSec: timeSec, tapAge: tapAge, phase: 0.7)
            }
            .overlay(alignment: .bottomLeading) {
                charmOverlay(slot: recipe.charms?.bottomLeft, corner: .bottomLeading, timeSec: timeSec, tapAge: tapAge, phase: 1.3)
            }
            .overlay(alignment: .bottomTrailing) {
                charmOverlay(slot: recipe.charms?.bottomRight, corner: .bottomTrailing, timeSec: timeSec, tapAge: tapAge, phase: 1.9)
            }
            .overlay {
                if state.tapBurstProgress > 0 && state.tapBurstProgress < 1.0 {
                    tapBurstOverlay(progress: state.tapBurstProgress)
                        .allowsHitTesting(false)
                }
            }
    }

    @ViewBuilder
    private func bubbleBackgroundShape(shape: MotiBubbleShape, radius: CGFloat, state: MotiBubbleFrameState) -> some View {
        let baseFill: AnyShapeStyle = {
            if recipe.fill.type == .solid {
                return AnyShapeStyle(Color(motiHex: recipe.fill.color).opacity(recipe.fill.opacity))
            } else {
                let endHex = recipe.fill.colorEnd ?? recipe.fill.color
                return AnyShapeStyle(
                    LinearGradient(
                        colors: [Color(motiHex: recipe.fill.color), Color(motiHex: endHex)],
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    ).opacity(recipe.fill.opacity)
                )
            }
        }()

        let strokeStyle: StrokeStyle = {
            switch recipe.border.style {
            case .dashed:
                return StrokeStyle(lineWidth: CGFloat(recipe.border.width), lineCap: .round, dash: [6, 5], dashPhase: CGFloat(state.dashPhase))
            case .dotted:
                return StrokeStyle(lineWidth: CGFloat(recipe.border.width), lineCap: .round, dash: [1.5, 5], dashPhase: CGFloat(state.dashPhase))
            default:
                return StrokeStyle(lineWidth: CGFloat(recipe.border.width), lineCap: .round, lineJoin: .round)
            }
        }()

        ZStack {
            if recipe.shape == .cat {
                catEarsOverlay(earLeftDeg: state.earLeftDeg, earRightDeg: state.earRightDeg)
            }
            shape
                .fill(baseFill)
                .shadow(
                    color: recipe.fill.softShadow ? Color.black.opacity(0.07) : .clear,
                    radius: recipe.fill.softShadow ? 8 : 0,
                    x: 0,
                    y: 4
                )
            if recipe.border.enabled && recipe.border.width > 0 {
                shape
                    .stroke(Color(motiHex: recipe.border.color), style: strokeStyle)
            }
        }
    }

    @ViewBuilder
    private func catEarsOverlay(earLeftDeg: Double, earRightDeg: Double) -> some View {
        GeometryReader { geo in
            let fill = Color(motiHex: recipe.fill.color).opacity(recipe.fill.opacity)
            let stroke = Color(motiHex: recipe.border.color)
            let bw = CGFloat(recipe.border.enabled ? recipe.border.width : 0)

            Path { p in
                p.move(to: CGPoint(x: 14, y: 12))
                p.addLine(to: CGPoint(x: 20, y: -8))
                p.addLine(to: CGPoint(x: 34, y: 8))
                p.closeSubpath()
            }
            .fill(fill)
            .overlay(
                Path { p in
                    p.move(to: CGPoint(x: 14, y: 12))
                    p.addLine(to: CGPoint(x: 20, y: -8))
                    p.addLine(to: CGPoint(x: 34, y: 8))
                }
                .stroke(stroke, lineWidth: bw)
            )
            .rotationEffect(.degrees(earLeftDeg), anchor: UnitPoint(x: 22 / max(geo.size.width, 1), y: 10 / max(geo.size.height, 1)))

            Path { p in
                p.move(to: CGPoint(x: geo.size.width - 14, y: 12))
                p.addLine(to: CGPoint(x: geo.size.width - 20, y: -8))
                p.addLine(to: CGPoint(x: geo.size.width - 34, y: 8))
                p.closeSubpath()
            }
            .fill(fill)
            .overlay(
                Path { p in
                    p.move(to: CGPoint(x: geo.size.width - 14, y: 12))
                    p.addLine(to: CGPoint(x: geo.size.width - 20, y: -8))
                    p.addLine(to: CGPoint(x: geo.size.width - 34, y: 8))
                }
                .stroke(stroke, lineWidth: bw)
            )
            .rotationEffect(.degrees(earRightDeg), anchor: UnitPoint(x: (geo.size.width - 22) / max(geo.size.width, 1), y: 10 / max(geo.size.height, 1)))
        }
        .allowsHitTesting(false)
    }

    @ViewBuilder
    private func charmOverlay(slot: MotiCharmSlot?, corner: Alignment, timeSec: Double, tapAge: Double?, phase: Double) -> some View {
        if let slot {
            let baseOffsetX: CGFloat = (corner == .topLeading || corner == .bottomLeading) ? -14 : 14
            let baseOffsetY: CGFloat = (corner == .topLeading || corner == .topTrailing) ? -18 : 14
            let size = 46 * CGFloat(slot.scale)

            Group {
                if MotiCharmCatalog.bundled.contains(slot.id) {
                    MotiLiveCharmView(
                        charmID: slot.id,
                        palette: recipe.palette ?? "sakura",
                        mode: recipe.performance.mode,
                        isActive: effectivelyActive,
                        tapEnabled: tapEnabled,
                        tapSequence: tapSequence
                    )
                } else if let asset = MotiMotionPack.bundled.charms[slot.id] {
                    MotiCharmCanvasView(
                        asset: asset,
                        slot: slot,
                        recipe: recipe,
                        timeSec: timeSec,
                        tapAge: tapAge,
                        phaseOffset: phase,
                        reducedMotion: effectiveReducedMotion
                    )
                } else {
                    // Explicit placeholder for unknown charm IDs rather than silently dropping
                    Circle()
                        .strokeBorder(Color(motiHex: recipe.border.color), style: StrokeStyle(lineWidth: 1.5, dash: [3, 3]))
                        .overlay(Text("?").font(.caption2).foregroundColor(Color(motiHex: recipe.border.color)))
                }
            }
            .frame(width: size, height: size)
            .rotationEffect(.degrees(slot.rotationDeg))
            .offset(x: baseOffsetX + CGFloat(slot.offsetX), y: baseOffsetY + CGFloat(slot.offsetY))
            .allowsHitTesting(false)
        }
    }

    @ViewBuilder
    private func tapBurstOverlay(progress: Double) -> some View {
        Canvas { ctx, size in
            let alpha = max(0, 1.0 - progress)
            let spread = 14.0 + progress * 24.0
            let angles = [-0.7, -2.4, 0.55, 2.55]
            let color = Color(motiHex: recipe.border.color).opacity(alpha)
            for (idx, ang) in angles.enumerated() {
                let cx = size.width * 0.5 + cos(ang) * spread * (idx.isMultiple(of: 2) ? 1.1 : 0.85)
                let cy = size.height * 0.5 + sin(ang) * spread
                let r = max(1.5, 4.0 * (1.0 - progress * 0.5))
                let rect = CGRect(x: cx - r, y: cy - r, width: r * 2, height: r * 2)
                ctx.fill(Path(ellipseIn: rect), with: .color(color))
            }
        }
    }
}

/// Offline shared-skin live charm renderer supporting all 100 MotiCharms IDs.
public struct MotiLiveCharmView: View {
    public let charmID: String
    public let palette: String
    public let mode: MotiPerformanceMode
    public let isActive: Bool
    public let tapEnabled: Bool
    public let tapSequence: Int

    public init(
        charmID: String,
        palette: String = "sakura",
        mode: MotiPerformanceMode = .balanced,
        isActive: Bool = true,
        tapEnabled: Bool = true,
        tapSequence: Int = 0
    ) {
        self.charmID = charmID
        self.palette = palette
        self.mode = mode
        self.isActive = isActive
        self.tapEnabled = tapEnabled
        self.tapSequence = tapSequence
    }

    public var body: some View {
        MotiLiveCharmWebRepresentable(
            charmID: charmID,
            palette: palette,
            mode: mode.rawValue,
            isActive: isActive,
            tapEnabled: tapEnabled,
            tapSequence: tapSequence
        )
    }
}

#if os(iOS)
private struct MotiLiveCharmWebRepresentable: UIViewRepresentable {
    let charmID: String
    let palette: String
    let mode: String
    let isActive: Bool
    let tapEnabled: Bool
    let tapSequence: Int

    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let cfg = WKWebViewConfiguration()
        let web = WKWebView(frame: .zero, configuration: cfg)
        web.isOpaque = false
        web.backgroundColor = .clear
        web.scrollView.isScrollEnabled = false
        web.scrollView.backgroundColor = .clear
        web.isUserInteractionEnabled = false
        loadCharmHTML(web)
        context.coordinator.lastCharm = charmID
        context.coordinator.lastPalette = palette
        context.coordinator.lastMode = mode
        context.coordinator.lastActive = isActive
        context.coordinator.lastTapEnabled = tapEnabled
        context.coordinator.lastTap = tapSequence
        return web
    }

    func updateUIView(_ web: WKWebView, context: Context) {
        if context.coordinator.lastCharm != charmID || context.coordinator.lastPalette != palette {
            context.coordinator.lastCharm = charmID
            context.coordinator.lastPalette = palette
            context.coordinator.lastMode = mode
            context.coordinator.lastActive = isActive
            context.coordinator.lastTapEnabled = tapEnabled
            loadCharmHTML(web)
        } else if context.coordinator.lastActive != isActive || context.coordinator.lastMode != mode || context.coordinator.lastTapEnabled != tapEnabled {
            context.coordinator.lastActive = isActive
            context.coordinator.lastMode = mode
            context.coordinator.lastTapEnabled = tapEnabled
            web.evaluateJavaScript("window.__motiSetActive && window.__motiSetActive(\(isActive ? "true" : "false"), '\(mode)', \(tapEnabled ? "true" : "false"));", completionHandler: nil)
        }
        if context.coordinator.lastTap != tapSequence {
            context.coordinator.lastTap = tapSequence
            if isActive && tapEnabled {
                web.evaluateJavaScript("window.__motiTap && window.__motiTap();", completionHandler: nil)
            }
        }
    }

    private func loadCharmHTML(_ web: WKWebView) {
        web.loadHTMLString(makeLiveCharmHTML(charmID: charmID, palette: palette, mode: mode, isActive: isActive, tapEnabled: tapEnabled), baseURL: nil)
    }

    final class Coordinator {
        var lastCharm = ""
        var lastPalette = ""
        var lastMode = ""
        var lastActive = true
        var lastTapEnabled = true
        var lastTap = 0
    }
}
#elseif os(macOS)
private struct MotiLiveCharmWebRepresentable: NSViewRepresentable {
    let charmID: String
    let palette: String
    let mode: String
    let isActive: Bool
    let tapEnabled: Bool
    let tapSequence: Int

    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeNSView(context: Context) -> WKWebView {
        let cfg = WKWebViewConfiguration()
        let web = WKWebView(frame: .zero, configuration: cfg)
        web.setValue(false, forKey: "drawsBackground")
        loadCharmHTML(web)
        context.coordinator.lastCharm = charmID
        context.coordinator.lastPalette = palette
        context.coordinator.lastMode = mode
        context.coordinator.lastActive = isActive
        context.coordinator.lastTapEnabled = tapEnabled
        context.coordinator.lastTap = tapSequence
        return web
    }

    func updateNSView(_ web: WKWebView, context: Context) {
        if context.coordinator.lastCharm != charmID || context.coordinator.lastPalette != palette {
            context.coordinator.lastCharm = charmID
            context.coordinator.lastPalette = palette
            context.coordinator.lastMode = mode
            context.coordinator.lastActive = isActive
            context.coordinator.lastTapEnabled = tapEnabled
            loadCharmHTML(web)
        } else if context.coordinator.lastActive != isActive || context.coordinator.lastMode != mode || context.coordinator.lastTapEnabled != tapEnabled {
            context.coordinator.lastActive = isActive
            context.coordinator.lastMode = mode
            context.coordinator.lastTapEnabled = tapEnabled
            web.evaluateJavaScript("window.__motiSetActive && window.__motiSetActive(\(isActive ? "true" : "false"), '\(mode)', \(tapEnabled ? "true" : "false"));", completionHandler: nil)
        }
        if context.coordinator.lastTap != tapSequence {
            context.coordinator.lastTap = tapSequence
            if isActive && tapEnabled {
                web.evaluateJavaScript("window.__motiTap && window.__motiTap();", completionHandler: nil)
            }
        }
    }

    private func loadCharmHTML(_ web: WKWebView) {
        web.loadHTMLString(makeLiveCharmHTML(charmID: charmID, palette: palette, mode: mode, isActive: isActive, tapEnabled: tapEnabled), baseURL: nil)
    }

    final class Coordinator {
        var lastCharm = ""
        var lastPalette = ""
        var lastMode = ""
        var lastActive = true
        var lastTapEnabled = true
        var lastTap = 0
    }
}
#endif

private func makeLiveCharmHTML(charmID: String, palette: String, mode: String, isActive: Bool, tapEnabled: Bool = true) -> String {
    let engineJS = MotiCharmCatalog.bundledLiveEngineSource
    return """
    <!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
    <style>html,body{margin:0;width:100%;height:100%;background:transparent;overflow:hidden}#s{width:100%;height:100%}#s svg{width:100%;height:100%;overflow:visible;display:block}</style>
    </head><body><div id="s"></div>
    <script>\(engineJS)</script>
    <script>
    (function(){
      var inst=window.MotiCharms100 && window.MotiCharms100.createCharm('\(charmID)','\(palette)');
      if(!inst) return;
      document.getElementById('s').appendChild(inst.svg);
      var active=\(isActive ? "true" : "false"), mode='\(mode)', tapEnabled=\(tapEnabled ? "true" : "false"), tapAt=null, localT=0, lastClock=performance.now(), lastDraw=-1, raf=null;
      function tick(now){
        raf=null;
        if(!active){
          if(tapAt!==null){ tapAt=null; inst.animate(localT, null); }
          lastClock=now;
          return;
        }
        var minDelta=mode==='vivid'?16:33;
        var tapAge=(tapAt!==null && tapEnabled)?(now-tapAt)/1000:null;
        var ended=false;
        if(tapAge!==null && tapAge>=3.6){ tapAt=null; tapAge=null; ended=true; }
        var idle=active && mode!=='eco';
        if(!idle && tapAge===null && !ended){ lastClock=now; return; }
        if(lastDraw>=0 && now-lastDraw<minDelta && !ended){ raf=requestAnimationFrame(tick); return; }
        var dt=Math.min(0.1,Math.max(0,(now-lastClock)/1000));
        lastClock=now; lastDraw=now;
        if(idle || tapAge!==null) localT+=dt;
        inst.animate(localT, tapAge);
        if(idle || tapAge!==null) raf=requestAnimationFrame(tick);
      }
      inst.animate(0, null);
      if(active && mode!=='eco') raf=requestAnimationFrame(tick);
      window.__motiTap=function(){
        if(!active || !tapEnabled) return;
        if(tapAt!==null) inst.animate(localT, null);
        tapAt=performance.now();
        lastClock=tapAt;
        if(!raf) raf=requestAnimationFrame(tick);
      };
      window.__motiSetActive=function(a,m,t){
        var nextT=(typeof t==='boolean')?t:tapEnabled;
        if(a===active && m===mode && nextT===tapEnabled) return;
        var wasRunning=active && (mode!=='eco' || tapAt!==null);
        active=a; mode=m; tapEnabled=nextT;
        if(!active){
          if(raf){ cancelAnimationFrame(raf); raf=null; }
          if(tapAt!==null){ tapAt=null; inst.animate(localT, null); }
          return;
        }
        if(!wasRunning) lastClock=performance.now();
        if((active && mode!=='eco') && !raf) raf=requestAnimationFrame(tick);
      };
    })();
    </script></body></html>
    """
}

private struct MotiCharmCanvasView: View {
    let asset: MotiCharmAsset
    let slot: MotiCharmSlot
    let recipe: MotiBubbleRecipe
    let timeSec: Double
    let tapAge: Double?
    let phaseOffset: Double
    let reducedMotion: Bool

    var body: some View {
        Canvas { ctx, size in
            let scale = min(size.width, size.height) / 48.0
            let primary = slot.primaryColor ?? asset.defaultColors.primary
            let accent = slot.accentColor ?? asset.defaultColors.accent
            let stroke = slot.strokeColor ?? asset.defaultColors.stroke

            for layer in asset.layers {
                let tr = MotiMotionEngine.evaluateCharmLayer(
                    motionChannel: layer.motion,
                    recipe: recipe,
                    timeSec: timeSec,
                    tapAgeSec: tapAge,
                    phaseOffset: phaseOffset,
                    reducedMotion: reducedMotion
                )

                let px = (layer.pivot.count > 0 ? layer.pivot[0] : 24.0) * scale
                let py = (layer.pivot.count > 1 ? layer.pivot[1] : 24.0) * scale

                ctx.drawLayer { layerCtx in
                    layerCtx.opacity = tr.opacity
                    layerCtx.translateBy(x: px + tr.tx * scale, y: py + tr.ty * scale)
                    layerCtx.rotate(by: .degrees(tr.rotationDeg))
                    layerCtx.scaleBy(x: tr.scaleX, y: tr.scaleY)
                    layerCtx.translateBy(x: -px, y: -py)
                    layerCtx.scaleBy(x: scale, y: scale)

                    for prim in layer.primitives {
                        let path = makePath(prim)
                        let itemOpacity = prim.opacity ?? 1.0
                        if let fillKey = prim.fill {
                            let hex = resolveColor(fillKey, primary: primary, accent: accent, stroke: stroke)
                            layerCtx.fill(path, with: .color(Color(motiHex: hex).opacity(itemOpacity)))
                        }
                        if let strokeKey = prim.stroke {
                            let hex = resolveColor(strokeKey, primary: primary, accent: accent, stroke: stroke)
                            layerCtx.stroke(
                                path,
                                with: .color(Color(motiHex: hex).opacity(itemOpacity)),
                                style: StrokeStyle(lineWidth: CGFloat(prim.strokeWidth ?? 1.6), lineCap: .round, lineJoin: .round)
                            )
                        }
                    }
                }
            }
        }
    }

    private func resolveColor(_ key: String, primary: String, accent: String, stroke: String) -> String {
        switch key {
        case "primary": return primary
        case "accent": return accent
        case "stroke": return stroke
        default: return key
        }
    }

    private func makePath(_ p: MotiVectorPrimitive) -> Path {
        switch p.type {
        case "path":
            return MotiSVGPathParser.parse(p.d ?? "")
        case "circle":
            let cx = p.cx ?? 24, cy = p.cy ?? 24, r = p.r ?? 4
            return Path(ellipseIn: CGRect(x: cx - r, y: cy - r, width: r * 2, height: r * 2))
        case "ellipse":
            let cx = p.cx ?? 24, cy = p.cy ?? 24, rx = p.rx ?? 6, ry = p.ry ?? 4
            return Path(ellipseIn: CGRect(x: cx - rx, y: cy - ry, width: rx * 2, height: ry * 2))
        case "rect":
            return Path(CGRect(x: p.x ?? 0, y: p.y ?? 0, width: p.width ?? 4, height: p.height ?? 4))
        default:
            return Path()
        }
    }
}
