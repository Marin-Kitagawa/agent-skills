package flat

import (
	"fmt"
	"time"

	"github.com/nsgo-dev/nsgo/core"
)

type color = core.Color

var defaultBlue = core.RGB(0x5A76F2)

func rgb(c color) (int, int, int) {
	r, g, b, _ := c.Components()
	return int(r*255 + .5), int(g*255 + .5), int(b*255 + .5)
}

func hex(c color) string { r, g, b := rgb(c); return fmt.Sprintf("#%02X%02X%02X", r, g, b) }

// Options says how an icon is shown. View takes theme colors such as core.ColorAccent and follows them as the theme changes; SVG takes literal ones.
type Options struct {
	Size core.Points
	// Color is a line icon's lines (black by default) or a two-tone icon's accent (#5A76F2 by default).
	Color core.Color
	// Light is the light tone: a two-tone icon's body, and the light parts of a LineDuo line icon. By default it is mixed from Color.
	Light core.Color
	// FillColor is the tone a SolidTint line icon fills its areas with. By default it is mixed from Color.
	FillColor core.Color
	// BadgeColor is the corner badge (a plus, a check, a slash...). By default it takes Color.
	BadgeColor core.Color
	// SemanticBadge inks a line icon's corner badge in its own meaning's color, green for add and red for remove, over BadgeColor.
	SemanticBadge bool
	// Variant is how a line icon is drawn: Outline by default.
	Variant Variant
	// StrokeWidth is a line icon's stroke width: any width above 0, 2 by default.
	StrokeWidth float64
	// Fill is the same as Variant: Fill, kept for older code.
	Fill          bool
	Hovered       func() bool
	Still         bool
	Label, TestID string
}

// resolved is o with its colors as the literal ones they are in cx's theme.
func (o Options) resolved(cx *core.Scope) Options {
	for _, c := range []*core.Color{&o.Color, &o.Light, &o.FillColor, &o.BadgeColor} {
		*c = cx.ResolveColor(*c)
	}
	return o
}

// SVG returns the icon at rest or in its hover pose. The colors of o must be literal: pass a theme color through core.Scope.ResolveColor first.
func (ic *Icon) SVG(o Options, hovered bool) *core.SVG {
	var p Player
	p.Set(ic, o.variant(), o.StrokeWidth, hovered, true, time.Time{})
	svg, _ := p.Frame(time.Time{}, ic.paint(o))
	return core.MustParseSVG(svg)
}
func (ic *Icon) View(o Options) core.Node {
	return core.Func(func(cx *core.Scope) core.Node {
		size := o.Size
		if size <= 0 {
			size = 24
		}
		mouse := core.NewSignal(cx, false)
		shown := core.NewSignal(cx, core.Untracked(cx, func() *core.SVG { return ic.SVG(o.resolved(cx), false) }))
		var paint Paint
		var p Player
		var stop func()
		var step func(time.Time)
		step = func(t time.Time) {
			svg, more := p.Frame(t, paint)
			shown.Set(core.MustParseSVG(svg))
			stop = nil
			if more {
				stop = cx.RequestAnimationFrame(step)
			}
		}
		cx.Effect(func() {
			on := (!o.Still && mouse.Get()) || (o.Hovered != nil && o.Hovered())
			paint = ic.paint(o.resolved(cx))
			now := cx.Now()
			p.Set(ic, o.variant(), o.StrokeWidth, on, cx.Env().ReduceMotion(), now)
			if stop != nil {
				stop()
			}
			step(now)
		})
		style := core.Style{Width: core.Pt(size), Height: core.Pt(size)}
		return core.View{Style: style, TestID: o.TestID, OnMouseEnter: func(core.MouseEvent) { mouse.Set(true) }, OnMouseLeave: func(core.MouseEvent) { mouse.Set(false) }, Children: []core.Node{core.SVGView{SVGFunc: shown.Get, Label: o.Label, Style: style}}}
	})
}
