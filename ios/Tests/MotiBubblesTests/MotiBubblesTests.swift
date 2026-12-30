import XCTest
@testable import MotiBubbles

final class MotiBubblesTests: XCTestCase {
    func testMotionPackLoadsAllCharms() {
        let pack = MotiMotionPack.bundled
        XCTAssertEqual(pack.version, "1.0")
        XCTAssertGreaterThanOrEqual(pack.charms.count, 7)

        let catalog = MotiCharmCatalog.bundled
        XCTAssertEqual(catalog.total, 100)
        XCTAssertEqual(catalog.items.count, 100)
        XCTAssertEqual(catalog.items.filter { $0.group == "mochi" }.count, 30)
        XCTAssertEqual(catalog.items.filter { $0.group == "mechanism" }.count, 70)
        XCTAssertNotNil(MotiCharmCatalog.bundledLiveEngineURL)
    }

    func testRecipeRoundTripJSON() throws {
        let original = MotiBubbleRecipe(
            id: "test-cat",
            name: "测试小猫",
            style: .mochi,
            shape: .cat,
            palette: "sakura",
            charms: MotiCharms(topLeft: MotiCharmSlot(id: "mochi-wink-cat-live", scale: 1.05, offsetX: 4, offsetY: -3, rotationDeg: -12)),
            motion: MotiMotionConfig(entrance: .jellyPop, bubbleIdle: .earTwitch, charmIdle: .gentle, tap: .squishSparkle, speed: 1.1, intensity: 0.9)
        )
        let json = try original.toJSON()
        let decoded = try MotiBubbleRecipe.fromJSON(json)
        XCTAssertEqual(original, decoded)
    }

    func testSchemaOptionalFieldsDecodeWithDefaults() throws {
        // Omitting cornerRadius, fill.opacity, and fill.softShadow must decode cleanly per schema
        let minimal = """
        {
          "version": "1.0",
          "id": "minimal",
          "style": "mochi",
          "shape": "ticket",
          "fill": { "type": "solid", "color": "#FFF9FB" },
          "border": { "enabled": true, "width": 1.6, "color": "#F2D5DF", "style": "dashed" },
          "motion": { "entrance": "jelly-pop", "bubbleIdle": "none", "charmIdle": "gentle", "tap": "squish-sparkle", "speed": 1.0, "intensity": 1.0 },
          "performance": { "mode": "balanced", "pauseOffscreen": true, "respectReducedMotion": true, "maxActiveInList": 6 }
        }
        """
        let decoded = try MotiBubbleRecipe.fromJSON(minimal)
        XCTAssertEqual(decoded.cornerRadius, 20.0)
        XCTAssertEqual(decoded.fill.opacity, 1.0)
        XCTAssertEqual(decoded.fill.softShadow, true)
    }

    func testAll12PresetsResolveIn100CharmCatalog() throws {
        let presetsURL = URL(fileURLWithPath: #filePath)
            .deletingLastPathComponent()
            .deletingLastPathComponent()
            .deletingLastPathComponent()
            .deletingLastPathComponent()
            .appendingPathComponent("shared/presets/presets.json")
        let data = try Data(contentsOf: presetsURL)
        let presets = try JSONDecoder().decode([MotiBubbleRecipe].self, from: data)
        XCTAssertEqual(presets.count, 12)

        let catalog = MotiCharmCatalog.bundled
        var resolvedCorners = 0
        for p in presets {
            for slot in [p.charms?.topLeft, p.charms?.topRight, p.charms?.bottomLeft, p.charms?.bottomRight].compactMap({ $0 }) {
                XCTAssertTrue(catalog.contains(slot.id), "Preset \(p.id) charm \(slot.id) missing in bundled 100-charm catalog")
                resolvedCorners += 1
            }
        }
        XCTAssertEqual(resolvedCorners, 25)
    }

    func testDeterministicMotionParitySamples() {
        let recipe = MotiBubbleRecipe(
            style: .mochi,
            shape: .cat,
            motion: MotiMotionConfig(entrance: .jellyPop, bubbleIdle: .breathe, charmIdle: .gentle, tap: .squishSparkle, speed: 1.0, intensity: 1.0),
            performance: MotiPerformanceConfig(mode: .balanced, pauseOffscreen: true, respectReducedMotion: true, maxActiveInList: 6)
        )

        // Sample t = 0.85s (quarter of 3.4s breathe period -> sin = 1.0)
        let s = MotiMotionEngine.evaluateBubble(recipe: recipe, timeSec: 0.85, entranceAgeSec: 2.0, tapAgeSec: nil)
        XCTAssertEqual(s.transform.scaleX, 1.008, accuracy: 1e-4)
        XCTAssertEqual(s.transform.scaleY, 0.994, accuracy: 1e-4)
        XCTAssertEqual(s.transform.ty, 0.45, accuracy: 1e-4)

        // Verify non-dizzy jelly pulse has zero rotation and zero horizontal drift
        var jellyRecipe = recipe
        jellyRecipe.motion.bubbleIdle = .jellySway
        let j = MotiMotionEngine.evaluateBubble(recipe: jellyRecipe, timeSec: 0.3, entranceAgeSec: 2.0, tapAgeSec: nil)
        XCTAssertEqual(j.transform.rotationDeg, 0.0, accuracy: 1e-6)
        XCTAssertEqual(j.transform.tx, 0.0, accuracy: 1e-6)

        // Blink peak at phase 0.91 -> t = 3.8 * 0.91 = 3.458s
        let blink = MotiMotionEngine.evaluateCharmLayer(motionChannel: "blink", recipe: recipe, timeSec: 3.458)
        XCTAssertEqual(blink.scaleY, 0.12, accuracy: 1e-3)

        // Eco mode freezes idle motion
        var ecoRecipe = recipe
        ecoRecipe.performance.mode = .eco
        let ecoState = MotiMotionEngine.evaluateBubble(recipe: ecoRecipe, timeSec: 0.8, entranceAgeSec: 2.0)
        XCTAssertEqual(ecoState.transform, .identity)
    }
}
