import XCTest
import SwiftUI
@testable import KubaiIcons

final class CatalogTests: XCTestCase {
    func testEveryNameHasAnIcon() {
        XCTAssertFalse(KubaiDuotoneName.allCases.isEmpty)
        XCTAssertEqual(DuoCatalog.icons.count, KubaiDuotoneName.allCases.count)
        for name in KubaiDuotoneName.allCases {
            XCTAssertNotNil(DuoCatalog.icon(name.rawValue), name.rawValue)
        }
    }

    func testNames() {
        XCTAssertEqual(KubaiDuotoneName(rawValue: "alarm-clock"), .alarmClock)
        XCTAssertEqual(KubaiDuotoneName.repeat.rawValue, "repeat")
        XCTAssertFalse(KubaiDuotoneName.bell.category.isEmpty)
    }

    func testEveryPathParses() {
        for icon in DuoCatalog.icons.values {
            for layer in icon.layers {
                XCTAssertFalse(layer.shape.path.isEmpty, "\(icon.name) layer \(layer.id)")
                XCTAssertGreaterThan(layer.shape.length, 0, "\(icon.name) layer \(layer.id)")
            }
            for (key, _) in icon.moves where key != "all" {
                XCTAssertTrue(icon.layers.contains { $0.id == key }, "\(icon.name) moves a layer it lacks: \(key)")
            }
        }
    }

    func testBadgeTones() {
        // A badged icon whose badge is its own layer carries its mark's colour.
        let toned = DuoCatalog.icons.values.filter { $0.tone != nil }
        XCTAssertFalse(toned.isEmpty)
        for icon in toned { XCTAssertNotNil(Color(hex: icon.tone!), icon.name) }
    }
}

final class PathTests: XCTestCase {
    func testArcs() {
        // A full circle of radius 5 drawn as two arcs.
        let p = SVGPath("M3 8A5 5 0 1 1 13 8A5 5 0 1 1 3 8Z")
        XCTAssertEqual(p.length, 2 * .pi * 5, accuracy: 0.01)
        XCTAssertEqual(p.path.boundingRect.minX, 3, accuracy: 0.001)
        XCTAssertEqual(p.path.boundingRect.maxY, 13, accuracy: 0.001)
    }

    func testRelativeCommandsAndRepeats() {
        let q = SVGPath("m1 1h2v2l-1 1-1-1z")
        XCTAssertEqual(q.path.boundingRect, CGRect(x: 1, y: 1, width: 2, height: 3))
    }

    func testCompactNumbers() {
        // "1.5.5" is 1.5 then .5; "-1-2" is -1 then -2.
        let p = SVGPath("M0 0L1.5.5L-1-2")
        XCTAssertEqual(p.path.boundingRect, CGRect(x: -1, y: -2, width: 2.5, height: 2.5))
    }
}

final class MotionTests: XCTestCase {
    func testRestIsStill() {
        for icon in DuoCatalog.icons.values {
            let poses = DuoMotion(icon).poses(icon, at: 1e9)
            for (key, move) in icon.moves {
                XCTAssertEqual(poses[key], move.restValues, icon.name)
            }
        }
    }

    func testMotionEndsWhereItSays() {
        let icon = DuoCatalog.icon("bell")!
        var m = DuoMotion(icon)
        m.set(true, icon: icon, at: 0)
        XCTAssertTrue(m.isRunning(icon, at: icon.duration - 1))
        XCTAssertFalse(m.isRunning(icon, at: icon.duration))
        m.set(false, icon: icon, at: 2000)
        XCTAssertEqual(m.remaining(icon, at: 2000), 360)
    }

    func testInstantJumps() {
        let icon = DuoCatalog.icon("bell")!
        var a = DuoMotion(icon), b = DuoMotion(icon)
        a.set(true, icon: icon, at: 0, instant: true)
        b.set(true, icon: icon, at: 0)
        XCTAssertEqual(a.poses(icon, at: 0), b.poses(icon, at: icon.duration))
    }
}

/// Replays the motion the web runtime recorded and checks every value of every frame.
/// Needs the reference from `node tools/swift-reference.mjs` in the main repository; without
/// KUBAI_MOTION_REFERENCE pointing at its directory, the test is skipped.
final class MotionParityTests: XCTestCase {
    struct Frame: Decodable { let t: Double; let layers: [String: [String: String]] }
    struct Scenario: Decodable { let events: [[Event]]; let frames: [Frame] }
    enum Event: Decodable {
        case time(Double), on(Bool)
        init(from d: Decoder) throws {
            let c = try d.singleValueContainer()
            if let b = try? c.decode(Bool.self) { self = .on(b) } else { self = .time(try c.decode(Double.self)) }
        }
    }
    struct Record: Decodable { let duration: Double; let scenarios: [String: Scenario] }

    private func numbers(_ s: String) -> [Double] {
        let re = try! NSRegularExpression(pattern: "-?\\d+(?:\\.\\d+)?(?:e-?\\d+)?")
        return re.matches(in: s, range: NSRange(s.startIndex..., in: s)).map { Double(s[Range($0.range, in: s)!])! }
    }

    func testEveryFrameMatchesTheWeb() throws {
        guard let dir = ProcessInfo.processInfo.environment["KUBAI_MOTION_REFERENCE"] else {
            throw XCTSkip("Set KUBAI_MOTION_REFERENCE to the directory tools/swift-reference.mjs writes")
        }
        let file = URL(fileURLWithPath: dir).appendingPathComponent("motion-reference.json")
        let reference = try JSONDecoder().decode([String: Record].self, from: Data(contentsOf: file))
        XCTAssertEqual(reference.count, DuoCatalog.icons.values.filter { !$0.moves.isEmpty }.count, "the reference is for another set")
        let tolerance = 0.0015 // the web rounds to 3 decimals
        var checked = 0, worst = 0.0, worstAt = ""
        for (name, rec) in reference.sorted(by: { $0.key < $1.key }) {
            let icon = try XCTUnwrap(DuoCatalog.icon(name), name)
            XCTAssertEqual(icon.duration, rec.duration, accuracy: 1e-9, name)
            for (sname, sc) in rec.scenarios {
                let events: [(Double, Bool)] = sc.events.map { e in
                    guard case .time(let t) = e[0], case .on(let on) = e[1] else { fatalError("bad event") }
                    return (t, on)
                }
                for f in sc.frames {
                    var m = DuoMotion(icon)
                    for (t, on) in events where t <= f.t + 1e-6 { m.set(on, icon: icon, at: t) }
                    let poses = m.poses(icon, at: f.t)
                    for (key, attrs) in f.layers {
                        let move = icon.moves[key]!, v = poses[key]!
                        let g = { (k: DuoKey) in v[k] ?? restPose[k]! }
                        var pairs: [(Double, Double, String)] = []
                        if let tr = attrs["transform"] {
                            let js = numbers(tr) // x+ox y+oy r sx sy -ox -oy
                            let sw: [Double] = [g(.x) + Double(move.origin.x), g(.y) + Double(move.origin.y), g(.r), g(.s) * g(.sx), g(.s) * g(.sy)]
                            for (i, label) in ["x", "y", "r", "sx", "sy"].enumerated() { pairs.append((js[i], sw[i], label)) }
                        }
                        if let o = attrs["opacity"] { pairs.append((Double(o)!, min(1, max(0, g(.a))), "a")) }
                        if let d = attrs["stroke-dasharray"] { pairs.append((numbers(d)[0], min(1, max(0, g(.w))), "w")) }
                        for (js, sw, label) in pairs {
                            let diff = abs(js - sw)
                            if diff > worst { worst = diff; worstAt = "\(name) \(sname) t=\(f.t) \(key).\(label)" }
                            if diff > tolerance {
                                XCTFail("\(name) \(sname) t=\(f.t) \(key).\(label): web \(js), Swift \(sw)")
                                return
                            }
                            checked += 1
                        }
                    }
                }
            }
        }
        print("Two-tone motion parity: \(checked) values across \(reference.count) icons; largest difference \(worst) (\(worstAt))")
    }
}

/// The line motion against the web engine (attach().at(t)), frame by frame, in the outline and
/// fill variants. Skipped without KUBAI_MOTION_REFERENCE, as above.
final class LineMotionParityTests: XCTestCase {
    struct Frame: Decodable { let t: Double; let layers: [String: [String: String]] }
    struct Variant: Decodable { let span: Double; let loops: Bool; let frames: [Frame] }

    private func numbers(_ s: String) -> [Double] {
        let re = try! NSRegularExpression(pattern: "-?\\d+(?:\\.\\d+)?(?:e-?\\d+)?")
        return re.matches(in: s, range: NSRange(s.startIndex..., in: s)).map { Double(s[Range($0.range, in: s)!])! }
    }

    func testEveryFrameMatchesTheWeb() throws {
        guard let dir = ProcessInfo.processInfo.environment["KUBAI_MOTION_REFERENCE"] else {
            throw XCTSkip("Set KUBAI_MOTION_REFERENCE to the directory tools/swift-reference.mjs writes")
        }
        let file = URL(fileURLWithPath: dir).appendingPathComponent("line-motion-reference.json")
        let reference = try JSONDecoder().decode([String: [String: Variant]].self, from: Data(contentsOf: file))
        XCTAssertEqual(reference.count, LineCatalog.icons.values.filter { !$0.fx.isEmpty }.count, "the reference is for another set")
        let tolerance = 0.0015
        var checked = 0, worst = 0.0, worstAt = "", failures = 0
        for (name, variants) in reference.sorted(by: { $0.key < $1.key }) {
            let icon = try XCTUnwrap(LineCatalog.icon(name), name)
            for (vname, rec) in variants {
                let variant = KubaiLineVariant(rawValue: vname)!
                let scene = icon.scene(stroke: 2, variant: variant)
                let motion = LineMotion(icon, scene: scene)
                XCTAssertEqual(motion.span, rec.span, accuracy: 1e-9, "\(name) \(vname) span")
                XCTAssertEqual(motion.loops, rec.loops, "\(name) \(vname) loops")
                var ghosts = Set<String>()
                for item in scene.items { for op in [item.op] + item.masks.flatMap({ $0 }) where op.ghost { ghosts.insert(op.key) } }
                for f in rec.frames {
                    let t: Double? = !motion.loops && f.t >= motion.span ? nil : f.t
                    let poses = motion.poses(at: t)
                    for (key, attrs) in f.layers {
                        guard let q = poses[key] else { XCTFail("\(name) \(vname): Swift does not move \(key)"); return }
                        var pairs: [(Double, Double, String)] = []
                        if let tr = attrs["transform"] {
                            let js = numbers(tr) // x+ox y+oy r sx sy -ox -oy
                            let ox = Double(q.o?.x ?? 12), oy = Double(q.o?.y ?? 12), k = q.s ?? 1
                            let sw: [Double] = [(q.x ?? 0) + ox, (q.y ?? 0) + oy, q.r ?? 0, k * (q.sx ?? 1), k * (q.sy ?? 1), -ox, -oy]
                            for (i, label) in ["x", "y", "r", "sx", "sy", "ox", "oy"].enumerated() { pairs.append((js[i], sw[i], label)) }
                        }
                        let swiftOpacity = q.a != nil || ghosts.contains(key) ? min(1, max(0, q.a ?? 0)) : nil
                        if (attrs["opacity"] != nil) != (swiftOpacity != nil) { XCTFail("\(name) \(vname) t=\(f.t) \(key): opacity set on one side only"); failures += 1 }
                        if let o = attrs["opacity"], let so = swiftOpacity { pairs.append((Double(o)!, so, "a")) }
                        let swiftDash = !scene.fill ? q.w.map { min(1, max(0, $0)) } : nil
                        if (attrs["stroke-dasharray"] != nil) != (swiftDash != nil) { XCTFail("\(name) \(vname) t=\(f.t) \(key): dash set on one side only"); failures += 1 }
                        if let d = attrs["stroke-dasharray"], let sd = swiftDash { pairs.append((numbers(d)[0], sd, "w")) }
                        if let c = attrs["clip"] {
                            let js = numbers(c)
                            pairs.append((js[0], q.clip.map { max(0, $0 + 6) } ?? 36, "clip"))
                            pairs.append((js[1], q.clipY.map { max(0, $0 + 6) } ?? 36, "clipY"))
                        } else if q.clip != nil || q.clipY != nil { XCTFail("\(name) \(vname) t=\(f.t) \(key): clip set on Swift only"); failures += 1 }
                        for (js, sw, label) in pairs {
                            let diff = abs(js - sw)
                            if diff > worst { worst = diff; worstAt = "\(name) \(vname) t=\(f.t) \(key).\(label)" }
                            if diff > tolerance {
                                XCTFail("\(name) \(vname) t=\(f.t) \(key).\(label): web \(js), Swift \(sw)")
                                failures += 1
                                break
                            }
                            checked += 1
                        }
                        if failures > 20 { return }
                    }
                }
            }
        }
        print("Line motion parity: \(checked) values across \(reference.count) icons; largest difference \(worst) (\(worstAt))")
    }
}

final class LineTests: XCTestCase {
    func testEveryNameHasAnIcon() {
        XCTAssertEqual(LineCatalog.icons.count, KubaiLineName.allCases.count)
        for name in KubaiLineName.allCases { XCTAssertNotNil(LineCatalog.icon(name.rawValue), name.rawValue) }
        XCTAssertEqual(KubaiLineName(rawValue: "alarm-clock"), .alarmClock)
    }

    func testEveryVariantDraws() {
        for icon in LineCatalog.icons.values {
            for variant in KubaiLineVariant.allCases {
                for s in [0.5, 1.5, 2, 2.75] {
                    let scene = icon.scene(stroke: s, variant: variant)
                    XCTAssertFalse(scene.items.isEmpty, "\(icon.name) \(variant) \(s)")
                }
            }
        }
    }

    func testNearestGeometry() {
        let icon = LineCatalog.icon("bell")!
        XCTAssertEqual(icon.geometries.map(\.stroke), [2, 1.5, 2.5])
        // A tie goes to the regular geometry, as on the web.
        XCTAssertEqual(icon.snapshot(for: 1.75).o.first?.shape.d, icon.snapshot(for: 2).o.first?.shape.d)
        XCTAssertEqual(icon.snapshot(for: 0.5).o.first?.shape.d, icon.snapshot(for: 1.5).o.first?.shape.d)
    }

    func testTransforms() {
        let t = SVGTransform.parse("translate(12 12) rotate(90) translate(-12 -12)")
        let p = CGPoint(x: 12, y: 2).applying(t)
        XCTAssertEqual(p.x, 22, accuracy: 1e-9); XCTAssertEqual(p.y, 12, accuracy: 1e-9)
        let r = CGPoint(x: 12, y: 2).applying(SVGTransform.parse("rotate(90 12 12)"))
        XCTAssertEqual(r.x, 22, accuracy: 1e-9); XCTAssertEqual(r.y, 12, accuracy: 1e-9)
    }

    private func motion(_ name: String) -> LineMotion {
        let icon = LineCatalog.icon(name)!
        return LineMotion(icon, scene: icon.scene(stroke: 2, variant: .outline))
    }

    func testOneShotPlaysOnceAndRests() {
        let m = motion("bell")
        XCTAssertFalse(m.loops)
        var p = LinePlayback()
        p.hover(true, motion: m, at: 1000, reduceMotion: false)
        XCTAssertEqual(p.time(m, at: 1100), 100)
        // Leaving does not cut a one-shot motion short.
        p.hover(false, motion: m, at: 1200, reduceMotion: false)
        XCTAssertNotNil(p.time(m, at: 1000 + m.span - 1))
        XCTAssertNil(p.time(m, at: 1000 + m.span))
        // Coming back restarts it.
        p.hover(true, motion: m, at: 5000, reduceMotion: false)
        XCTAssertEqual(p.time(m, at: 5000), 0)
    }

    func testLoopRunsWhileHoveredAndStopsAtTheEndOfACycle() throws {
        let name = try XCTUnwrap(LineCatalog.icons.values.first { LineMotion($0, scene: $0.scene(stroke: 2, variant: .outline)).loops }?.name)
        let m = motion(name), P = m.span
        var p = LinePlayback()
        p.hover(true, motion: m, at: 0, reduceMotion: false)
        XCTAssertNotNil(p.time(m, at: 5 * P + 10))
        // Hovering again mid-loop does not restart it.
        p.hover(false, motion: m, at: 5 * P + 20, reduceMotion: false)
        p.hover(true, motion: m, at: 5 * P + 30, reduceMotion: false)
        XCTAssertEqual(p.time(m, at: 5 * P + 40), 5 * P + 40)
        p.hover(false, motion: m, at: 5 * P + 50, reduceMotion: false)
        XCTAssertNotNil(p.time(m, at: 6 * P - 17))
        XCTAssertNil(p.time(m, at: 6 * P - 16))
        // A trigger plays one cycle.
        var q = LinePlayback()
        q.play(m, at: 0, reduceMotion: false)
        XCTAssertNotNil(q.time(m, at: P - 17))
        XCTAssertNil(q.time(m, at: P - 16))
    }

    func testReduceMotionStaysStill() {
        let m = motion("bell")
        var p = LinePlayback()
        p.hover(true, motion: m, at: 0, reduceMotion: true)
        XCTAssertNil(p.time(m, at: 10))
    }
}

/// The layered motion, run through JavaScriptCore, against the web's own controller
/// (runtime.js animate()) frame by frame: each frame's named elements and moving attributes,
/// numbers rounded to two decimals, hashed. Skipped without KUBAI_MOTION_REFERENCE.
@MainActor
final class LayeredMotionParityTests: XCTestCase {
    struct Scenario: Decodable { let events: [[Event]]; let frames: [String] }
    enum Event: Decodable {
        case number(Double), word(String), flag(Bool)
        init(from d: Decoder) throws {
            let c = try d.singleValueContainer()
            if let b = try? c.decode(Bool.self) { self = .flag(b) }
            else if let n = try? c.decode(Double.self) { self = .number(n) }
            else { self = .word(try c.decode(String.self)) }
        }
    }

    static let moving = ["d", "transform", "r", "cx", "cy", "opacity", "stroke-dashoffset", "stroke-dasharray", "y", "stroke-width"]
    static let numberRE = try! NSRegularExpression(pattern: "-?\\d*\\.?\\d+(?:e-?\\d+)?")

    static func round2(_ v: String) -> String {
        let ns = v as NSString
        var out = "", last = 0
        for m in numberRE.matches(in: v, range: NSRange(location: 0, length: ns.length)) {
            out += ns.substring(with: NSRange(location: last, length: m.range.location - last))
            let x = Double(ns.substring(with: m.range)) ?? 0
            let r = (x * 100 + 0.5).rounded(.down) / 100
            if r == 0 { out += "0" }
            else if r == r.rounded() { out += String(Int(r)) }
            else {
                var s = String(format: "%.2f", r)
                while s.hasSuffix("0") { s.removeLast() }
                out += s
            }
            last = m.range.location + m.range.length
        }
        return out + ns.substring(from: last)
    }

    static func hash(_ doc: SVGDoc) -> String {
        let s = doc.nodes.compactMap { n -> String? in
            guard let name = n.attrs["data-n"] else { return nil }
            return name + "|" + moving.compactMap { k in n.attrs[k].map { "\(k)=\(round2($0))" } }.joined(separator: ";")
        }.joined(separator: "\n")
        var h: UInt32 = 0x811c9dc5
        for b in s.utf16 { h ^= UInt32(b); h = h &* 0x01000193 }
        return String(h, radix: 16)
    }

    func testEveryFrameMatchesTheWeb() throws {
        guard let dir = ProcessInfo.processInfo.environment["KUBAI_MOTION_REFERENCE"] else {
            throw XCTSkip("Set KUBAI_MOTION_REFERENCE to the directory tools/swift-reference.mjs writes")
        }
        guard LayeredEngine.shared.available else { throw XCTSkip("No JavaScriptCore") }
        let file = URL(fileURLWithPath: dir).appendingPathComponent("layered-motion-reference.json")
        let reference = try JSONDecoder().decode([String: [String: Scenario]].self, from: Data(contentsOf: file))
        XCTAssertEqual(reference.count, LayeredCatalog.icons.count, "the reference is for another set")
        let colors = LayeredColors(accent: LayeredColors.ref, soft: false, badge: nil)
        var checked = 0, failures = 0
        for (name, scenarios) in reference.sorted(by: { $0.key < $1.key }) {
            let icon = try XCTUnwrap(LayeredCatalog.icon(name), name)
            for (sname, sc) in scenarios.sorted(by: { $0.key < $1.key }) {
                let inst = LayeredInstance(icon: icon, colors: colors, active: false)
                defer { inst.release() }
                var e = 0
                for (i, want) in sc.frames.enumerated() {
                    let t = (Double(i) * 1000 / 30 * 1000).rounded() / 1000
                    inst.frame(t)
                    let got = Self.hash(inst.renderer.doc)
                    if got != want {
                        failures += 1
                        XCTFail("\(name) \(sname) frame \(i) (t=\(t))")
                        break
                    }
                    checked += 1
                    while e < sc.events.count, case .number(let at) = sc.events[e][0], at <= t + 1e-6 {
                        guard case .word(let kind) = sc.events[e][1], case .flag(let on) = sc.events[e][2] else { break }
                        if kind == "hover" { inst.hover(on, at: at, reduceMotion: false) } else { inst.setActive(on, at: at, reduceMotion: false) }
                        e += 1
                    }
                }
                if failures > 20 { return }
            }
        }
        print("Layered motion parity: \(checked) frames across \(reference.count) icons")
    }
}

@MainActor
final class LayeredTests: XCTestCase {
    func testEveryNameHasAnIcon() {
        XCTAssertEqual(LayeredCatalog.icons.count, KubaiIconName.allCases.count)
        for name in KubaiIconName.allCases { XCTAssertNotNil(LayeredCatalog.icon(name.rawValue), name.rawValue) }
        XCTAssertEqual(KubaiIconName(rawValue: "folder-plus"), .folderPlus)
    }

    func testEveryMarkupResolvesAndParses() {
        for soft in [false, true] {
            let colors = LayeredColors(accent: [236, 72, 153], soft: soft, badge: nil)
            for icon in LayeredCatalog.icons.values {
                let markup = colors.resolve(icon.markup)
                XCTAssertFalse(markup.contains("{t") || markup.contains("{p") || markup.contains("{w}"), "\(icon.name): token left")
                let doc = SVGDoc(markup)
                XCTAssertFalse(doc.nodes.isEmpty, icon.name)
                // Every url(#…) points at an element.
                for n in doc.nodes { for v in n.attrs.values { if let id = SVGDoc.ref(v) { XCTAssertNotNil(doc.element(id: id), "\(icon.name): \(id)") } } }
            }
        }
    }

    func testColoursFollowColorJS() {
        // tint() of the reference colours at the reference accent is the identity.
        let ref = LayeredColors.ref
        XCTAssertEqual(LayeredColors.tint("#5393FF", ref), "#5393FF")
        XCTAssertEqual(LayeredColors.tint("#93BBFF", ref), "#93BBFF")
        // As color.js: soft lifts the fill 10% toward white and darkens the edge to 84%.
        let soft = LayeredColors(accent: ref, soft: true, badge: nil)
        XCTAssertEqual(LayeredColors.hex(soft.c), "#649EFF")
        XCTAssertEqual(LayeredColors.hex(soft.e), "#467BD6")
    }

    func testEveryIconMoves() throws {
        guard LayeredEngine.shared.available else { throw XCTSkip("No JavaScriptCore") }
        let colors = LayeredColors(accent: LayeredColors.ref, soft: false, badge: nil)
        for icon in LayeredCatalog.icons.values {
            let inst = LayeredInstance(icon: icon, colors: colors, active: false)
            defer { inst.release() }
            // Pulses and shakes end where they start, so look part-way through.
            let before = LayeredMotionParityTests.hash(inst.renderer.doc)
            let moved = [0.3, 0.5, 0.7].contains { q in inst.still(q); return LayeredMotionParityTests.hash(inst.renderer.doc) != before }
            XCTAssertTrue(moved, "\(icon.name) does not move")
        }
    }

    func testTapState() throws {
        guard LayeredEngine.shared.available else { throw XCTSkip("No JavaScriptCore") }
        let icon = try XCTUnwrap(LayeredCatalog.icon("bookmark"))
        XCTAssertTrue(icon.tap)
        let colors = LayeredColors(accent: LayeredColors.ref, soft: false, badge: nil)
        let off = LayeredInstance(icon: icon, colors: colors, active: false), on = LayeredInstance(icon: icon, colors: colors, active: true)
        defer { off.release(); on.release() }
        XCTAssertNotEqual(LayeredMotionParityTests.hash(off.renderer.doc), LayeredMotionParityTests.hash(on.renderer.doc))
        off.setActive(true, at: 0, reduceMotion: true)
        XCTAssertEqual(LayeredMotionParityTests.hash(off.renderer.doc), LayeredMotionParityTests.hash(on.renderer.doc))
    }
}
