// Package kubai is Kubai Icons for NSGo: 3,100+ layered, colour-derived icons that move on hover, drawn by the platform through NSGo.
//
// Each icon is a function returning a shared *Icon; View shows it, moving on hover:
//
//	core.View{Class: "flex-row items-center gap-2", Children: []core.Node{
//		kubai.Folder().View(kubai.Options{Size: 24}),
//		core.Text{Content: "Documents"},
//	}}
//
// The icons are generated from kubai087/kubai-icons (MIT) by packages/go/generate.mjs, which renders every icon with the library's own code at keyframes along its motion; the runtime interpolates between them. NSGo draws SVG without masks or filters, so the generator turns the masks into clip paths and the highlight into bands cut to shape, and the view stacks the icon's layers, casting the drop shadow of each part that casts it on the web with a drop-shadow filter. Unused icons are left out of the executable.
package kubai

import (
	"strconv"
	"sync"
	"time"

	"github.com/nsgo-dev/nsgo/core"
)

// Variant is the look of an icon.
type Variant uint8

const (
	// Color is the default look: the accent at full strength, with white marks.
	Color Variant = iota
	// Soft is the clear look: fills lifted toward white, outlines a step deeper, white marks turned deep.
	Soft
)

// Options says how View shows an icon. The zero value is a 24-point icon in the default blue that moves when the mouse is over it.
type Options struct {
	// Size is the side of the icon's canvas in points; 24 when 0. The shadow reaches a little past it.
	Size core.Points
	// Color is the accent every colour of the icon derives from; DefaultColor when zero. ColorFunc, when set, is followed instead. Either may be a theme colour such as core.ColorAccent, which View follows as the theme changes.
	Color     core.Color
	ColorFunc func() core.Color
	// Variant is Color or Soft.
	Variant Variant
	// BadgeColor is the ink of a corner badge's disc; each badge's dark grey when zero.
	BadgeColor core.Color
	// SemanticBadge inks a corner badge in its own meaning's colour, green for add and red for remove, over BadgeColor.
	SemanticBadge bool
	// Hovered, when set, plays the hover motion while it reports true, so that a parent such as a button can drive it.
	Hovered func() bool
	// Still keeps the icon at rest whatever the mouse does; Hovered still moves it.
	Still bool
	// Active, when set, is the toggled state of an icon a click toggles (Icon.Tap), such as a saved bookmark. Icons that do not toggle ignore it.
	Active func() bool
	// NoShadow leaves out the drop shadow.
	NoShadow bool
	// Label names the icon for assistive technology; without one it is a decoration it does not see.
	Label string
	// TestID names the icon's view for tests.
	TestID string
}

// Motion is upstream's: 460 ms on cubic-bezier(.22, 1, .36, 1).
const Motion = 460 * time.Millisecond

var ease = cubicBezier(0.22, 1, 0.36, 1)

// Icon is one icon. Icon functions return the same *Icon each time; it is safe to use from any goroutine.
type Icon struct {
	name      string
	tone      string
	tap       bool
	templates []template
	tracks    []track

	mu         sync.Mutex
	cache      map[frameKey]*core.SVG
	layerCache map[frameKey][]*core.SVG
	fills      map[fillKey]*template
}

// Name is the icon's upstream id, such as "folder-plus".
func (ic *Icon) Name() string { return ic.name }

// Tap reports whether a click toggles the icon (see Options.Active).
func (ic *Icon) Tap() bool { return ic.tap }

// Tone is the semantic colour of the icon's corner badge as a hex string, or "" when it has none.
func (ic *Icon) Tone() string { return ic.tone }

// String returns the icon's name.
func (ic *Icon) String() string { return "kubai." + strconv.Quote(ic.name) }

// Canvas geometry: icons are drawn on a 31-unit canvas whose viewBox is 0 -3 31 31, and rendered with room for the shadow round it, as upstream's standalone SVGs are.
const (
	canvas = 31
	pad    = 2.5
	side   = canvas + 2*pad
)

const svgHead = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2.5 -5.5 36 36" width="36" height="36" fill="none">`

// motionSteps is how many steps a motion's frames take from rest to the end of the hover: under a pixel apart even at 112 points, and few enough that a motion playing again finds the frames it parsed the time before.
const motionSteps = 64

type frameKey struct {
	p    paint
	v, a uint16
	out  bool
}

// The cache holds the poses icons rest in and those passed through recently; it is cleared when it grows past this many.
const cacheMax = 256

func newFrameKey(p paint, v, a float64, out bool) frameKey {
	return frameKey{p: p, v: uint16(v*1024 + 0.5), a: uint16(a*1024 + 0.5), out: out}
}

// frame returns the icon at hover progress v and toggle progress a, both 0 to 1, on its way out (back to rest) or in.
func (ic *Icon) frame(p paint, v, a float64, out bool) *core.SVG {
	k := newFrameKey(p, v, a, out)
	ic.mu.Lock()
	s := ic.cache[k]
	ic.mu.Unlock()
	if s != nil {
		return s
	}
	s = core.MustParseSVG([]byte(svgHead + whole(ic.pose(p, k)) + "</svg>"))
	ic.mu.Lock()
	if ic.cache == nil || len(ic.cache) >= cacheMax {
		ic.cache = make(map[frameKey]*core.SVG)
	}
	ic.cache[k] = s
	ic.mu.Unlock()
	return s
}

// markup writes the SVG document of a pose.
func (ic *Icon) markup(p paint, v, a float64, out bool) string {
	return svgHead + whole(ic.pose(p, newFrameKey(p, v, a, out))) + "</svg>"
}

// empty is the document of a layer with nothing in it.
var empty = sync.OnceValue(func() *core.SVG { return core.MustParseSVG([]byte(svgHead + "</svg>")) })

// layer returns layer i of a pose (see layer) as a document with the pose's definitions; a pose with fewer layers, or nothing in layer i, gives an empty one. The layers of a pose are parsed together and kept as frame keeps whole poses.
func (ic *Icon) layer(p paint, v, a float64, out bool, i int) *core.SVG {
	k := newFrameKey(p, v, a, out)
	ic.mu.Lock()
	ls := ic.layerCache[k]
	ic.mu.Unlock()
	if ls == nil {
		defs, parts := splitLayers(ic.pose(p, k))
		ls = make([]*core.SVG, len(parts))
		for j, l := range parts {
			if l.body == "" {
				ls[j] = empty()
				continue
			}
			ls[j] = core.MustParseSVG([]byte(svgHead + defs + l.body + "</svg>"))
		}
		ic.mu.Lock()
		if ic.layerCache == nil || len(ic.layerCache) >= cacheMax {
			ic.layerCache = make(map[frameKey][]*core.SVG)
		}
		ic.layerCache[k] = ls
		ic.mu.Unlock()
	}
	if i >= len(ls) {
		return empty()
	}
	return ls[i]
}

// pose writes the markup of the pose k names, layer markers included.
func (ic *Icon) pose(p paint, k frameKey) string {
	v, a := float64(k.v)/1024, float64(k.a)/1024
	ps := ic.track(v, 0, k.out)
	if ic.tap && a > 0 {
		pa := ic.track(v, 1, k.out)
		switch {
		case a >= 1:
			ps = pa
		case pa.t == ps.t:
			ps = pose{t: ps.t, slots: lerp(ps.slots, pa.slots, a)}
		case a >= 0.5:
			ps = pa
		}
	}
	return ic.filled(p, ps.t).render(ps.slots)
}

// filled returns template t with its colours resolved for p. Colour tokens sit wholly in the text between numbers, so each piece is filled on its own.
func (ic *Icon) filled(p paint, t int) *template {
	k := fillKey{p, t}
	ic.mu.Lock()
	defer ic.mu.Unlock()
	if f := ic.fills[k]; f != nil {
		return f
	}
	src := &ic.templates[t]
	f := &template{Text: make([]string, len(src.Text)), Refs: src.Refs}
	for i, s := range src.Text {
		f.Text[i] = p.fill(s)
	}
	if ic.fills == nil || len(ic.fills) >= cacheMax {
		ic.fills = make(map[fillKey]*template)
	}
	ic.fills[k] = f
	return f
}

type fillKey struct {
	p paint
	t int
}

// track finds the track of the toggle state, preferring the one that plays back to rest when out, and returns its pose at v.
func (ic *Icon) track(v float64, active float64, out bool) pose {
	var pick *track
	for i := range ic.tracks {
		tr := &ic.tracks[i]
		if tr.Active != (active >= 1) {
			continue
		}
		if pick == nil || tr.Out == out {
			pick = tr
		}
	}
	return pick.at(v)
}

// accent is the accent o asks for, a theme colour not yet resolved.
func (o Options) accent() core.Color {
	accent := o.Color
	if o.ColorFunc != nil {
		accent = o.ColorFunc()
	}
	if accent == 0 {
		accent = DefaultColor
	}
	return accent
}

// resolved is o with its colours, ColorFunc's included, as the literal ones they are in cx's theme.
func (o Options) resolved(cx *core.Scope) Options {
	o.Color, o.ColorFunc = cx.ResolveColor(o.accent()), nil
	o.BadgeColor = cx.ResolveColor(o.BadgeColor)
	return o
}

// paint takes literal colours: a theme colour's channels are unknown until resolved gives them.
func (ic *Icon) paint(o Options) paint {
	badge := ""
	switch {
	case o.SemanticBadge && ic.tone != "":
		badge = ic.tone
	case o.BadgeColor != 0:
		badge = colorRGB(o.BadgeColor).hex()
	}
	return newPaint(colorRGB(o.accent()), o.Variant == Soft, badge)
}

// SVG returns the icon as an SVG in its own colours, at rest or at the end of its hover, without the shadow: for core.SVGView, a canvas, a menu or a tray icon. Its viewBox has room for the shadow round the 31-unit canvas, so the artwork fills about 86% of it. o.Active, when set, is read once. Its colours must be literal: pass a theme colour through core.Scope.ResolveColor first.
func (ic *Icon) SVG(o Options, hovered bool) *core.SVG {
	v, a := 0.0, 0.0
	if hovered {
		v = 1
	}
	if o.Active != nil && o.Active() {
		a = 1
	}
	return ic.frame(ic.paint(o), v, a, false)
}

// shadowStyle is upstream's shadow as a drop-shadow filter: the silhouette moved down 2 units and blurred by a Gaussian of deviation 2, whose blur radius is twice that, in a light tint of the accent at 21% opacity.
func shadowStyle(p paint, unit core.Points) core.Style {
	c := coreColor(parseHex(tint("#8AB6FF", p.c)), 0.21)
	return core.Style{Filters: []core.Filter{core.DropShadow(core.Point{Y: 2 * unit}, 4*unit, c)}}
}

// View shows the icon, o.Size points square, moving when the mouse is over it, when o.Hovered reports true or, for an icon a click toggles, when o.Active changes. The shadow and the room the motion takes reach past the square without taking space in the layout.
func (ic *Icon) View(o Options) core.Node {
	return core.Func(func(cx *core.Scope) core.Node {
		size := o.Size
		if size <= 0 {
			size = 24
		}
		unit := size / canvas
		mouse := core.NewSignal(cx, false)
		hovered := func() bool {
			if o.Hovered != nil && o.Hovered() {
				return true
			}
			return !o.Still && mouse.Get()
		}
		active := func() bool { return ic.tap && o.Active != nil && o.Active() }

		// The pose shown: hover and toggle progress, in steps of motionSteps while they move, and whether the hover is on its way out.
		type shown struct {
			v, a float64
			out  bool
		}
		pose := core.NewSignal(cx, shown{a: b2f(core.Untracked(cx, active))})
		var hm, am motion
		am = newMotion(pose.GetUntracked().a, cx.Now())
		hm = newMotion(0, cx.Now())
		var stop func()
		var step func(at time.Time)
		step = func(at time.Time) {
			v, mv := hm.moving(at)
			a, ma := am.moving(at)
			if mv || ma {
				v, a = quantize(v), quantize(a)
				stop = cx.RequestAnimationFrame(step)
			} else {
				stop = nil
			}
			pose.Set(shown{v, a, hm.to == 0})
		}
		cx.Effect(func() {
			h, act := b2f(hovered()), b2f(active())
			now := cx.Now()
			still := cx.Env().ReduceMotion()
			hm.toward(h, now, still)
			am.toward(act, now, still)
			// A frame this effect asked for is cancelled when it runs again, so it asks again.
			if stop != nil {
				stop()
			}
			core.Untracked(cx, func() struct{} { step(now); return struct{}{} })
		})

		box := side * unit
		paint := func() paint { return ic.paint(o.resolved(cx)) }
		// The icon is drawn as a stack of its layers, each in a view of its own, so that the canvas casts each shadowed layer's shadow over the layers below it, as upstream casts the shadow of each part it marks.
		place := core.Style{Position: core.Absolute, Left: core.Pt(-pad * unit), Top: core.Pt(-pad * unit),
			Width: core.Pt(box), Height: core.Pt(box), PointerEvents: core.PointerEventsNone}
		layers := make([]core.Node, ic.layerCount())
		for i := range layers {
			v := core.SVGView{
				SVGFunc: func() *core.SVG {
					s := pose.Get()
					return ic.layer(paint(), s.v, s.a, s.out, i)
				},
				Style: place,
			}
			if i%2 == 1 {
				v.StyleFunc = func() core.Style {
					if o.NoShadow {
						return core.Style{}
					}
					return shadowStyle(paint(), unit)
				}
			}
			if i == 0 {
				v.Label = o.Label
			}
			layers[i] = v
		}
		return core.View{
			Style:        core.Style{Width: core.Pt(size), Height: core.Pt(size)},
			OnMouseEnter: func(core.MouseEvent) { mouse.Set(true) },
			OnMouseLeave: func(core.MouseEvent) { mouse.Set(false) },
			TestID:       o.TestID,
			Children:     layers,
		}
	})
}

func quantize(x float64) float64 { return float64(int(x*motionSteps+0.5)) / motionSteps }

// motion is a value going along Motion to 0 or 1, rest or the end of the hover. A new target on the way takes over from where the value is, over the whole curve.
type motion struct {
	from, to float64
	start    time.Time
}

func newMotion(to float64, now time.Time) motion { return motion{from: to, to: to, start: now} }

// toward heads for to from where the value is now; still, as when the system asks for less motion, puts it there at once.
func (m *motion) toward(to float64, now time.Time, still bool) {
	switch {
	case still:
		m.from, m.to, m.start = to, to, now
	case to != m.to:
		v, _ := m.moving(now)
		m.from, m.to, m.start = v, to, now
	}
}

// moving returns the value at now, and whether it is still on its way.
func (m *motion) moving(now time.Time) (float64, bool) {
	if m.from == m.to {
		return m.to, false
	}
	t := float64(now.Sub(m.start)) / float64(Motion)
	if t >= 1 {
		return m.to, false
	}
	return m.from + (m.to-m.from)*ease(max(t, 0)), true
}

// cubicBezier returns CSS's cubic-bezier(x1, y1, x2, y2) timing function.
func cubicBezier(x1, y1, x2, y2 float64) func(float64) float64 {
	bez := func(t, p1, p2 float64) float64 {
		u := 1 - t
		return 3*u*u*t*p1 + 3*u*t*t*p2 + t*t*t
	}
	return func(x float64) float64 {
		lo, hi := 0.0, 1.0
		for range 40 {
			mid := (lo + hi) / 2
			if bez(mid, x1, x2) < x {
				lo = mid
			} else {
				hi = mid
			}
		}
		return bez((lo+hi)/2, y1, y2)
	}
}

func b2f(b bool) float64 {
	if b {
		return 1
	}
	return 0
}
