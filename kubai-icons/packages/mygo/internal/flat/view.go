package flat

import (
	"fmt"
	"time"

	"github.com/egoist/mygo/ui"
)

type color = ui.Color

var defaultBlue = ui.Hex("#5A76F2")

func rgb(c color) (int, int, int) { return int(c.R), int(c.G), int(c.B) }

func hex(c color) string { r, g, b := rgb(c); return fmt.Sprintf("#%02X%02X%02X", r, g, b) }

type Options struct {
	Size float32
	// Color is a line icon's lines (black by default) or a two-tone icon's accent (#5A76F2 by default).
	Color ui.Color
	// Light is the light tone: a two-tone icon's body, and the light parts of a LineDuo line icon. By default it is mixed from Color.
	Light ui.Color
	// FillColor is the tone a SolidTint line icon fills its areas with. By default it is mixed from Color.
	FillColor ui.Color
	// BadgeColor is the corner badge (a plus, a check, a slash...). By default it takes Color.
	BadgeColor ui.Color
	// SemanticBadge inks a line icon's corner badge in its own meaning's color, green for add and red for remove, over BadgeColor.
	SemanticBadge bool
	// Variant is how a line icon is drawn: Outline by default.
	Variant Variant
	// StrokeWidth is a line icon's stroke width: any width above 0, 2 by default.
	StrokeWidth float64
	// Fill is the same as Variant: Fill, kept for older code.
	Fill           bool
	Hovered, Still bool
	Label          string
}

func (ic *Icon) SVG(o Options, hovered bool) *ui.SVG {
	var p Player
	p.Set(ic, o.variant(), o.StrokeWidth, hovered, true, time.Time{})
	svg, _ := p.Frame(time.Time{}, ic.paint(o))
	return ui.MustParseSVG(svg)
}
func (ic *Icon) View(c *ui.Context, o Options) ui.Element {
	size := o.Size
	if size <= 0 {
		size = 24
	}
	box := ui.Box(c).Size(size, size)
	if o.Label != "" {
		box = box.Label(o.Label)
	}
	p := ui.Local(box, "flat.motion", func() Player { return Player{} })
	p.Set(ic, o.variant(), o.StrokeWidth, o.Hovered || (!o.Still && box.Hovered()), c.Preferences().ReduceMotion, c.Now())
	paint := ic.paint(o)
	return box.Draw(func(pt *ui.Painter, r ui.Rect) {
		svg, more := p.Frame(pt.Now(), paint)
		if more {
			pt.AnimationFrame()
		}
		pt.Image(ui.MustParseSVG(svg), r, ui.Contain)
	})
}
