package line

import (
	"bytes"
	"fmt"
	"github.com/kubai087/kubai-icons/packages/nsgo/internal/flat"
	"github.com/nsgo-dev/nsgo/core"
	"github.com/nsgo-dev/nsgo/nsgotest"
	"testing"
	"time"
)

func TestCatalog(t *testing.T) {
	if len(catalog) != Count {
		t.Fatal(len(catalog))
	}
	seen := map[string]bool{}
	for _, get := range catalog {
		ic := get()
		if seen[ic.Name()] || get() != ic {
			t.Fatal(ic.Name())
		}
		seen[ic.Name()] = true
		looks := []struct {
			v flat.Variant
			w float64
		}{}
		for _, v := range []flat.Variant{Outline, LineDuo, Fill, SolidTint} {
			for _, w := range []float64{0, 1.6, 2.6} {
				looks = append(looks, struct {
					v flat.Variant
					w float64
				}{v, w})
			}
		}
		for _, look := range looks {
			if ic.SVG(Options{Variant: look.v, StrokeWidth: look.w}, false) == nil {
				t.Fatal(ic.Name())
			}
			var p flat.Player
			now := time.Unix(0, 0)
			for j, on := range []bool{true, false, true} {
				p.Set(ic, look.v, look.w, on, false, now)
				now = now.Add(175 * time.Millisecond)
				svg, more := p.Frame(now, flat.Paint{Ink: "#123456", Light: "#abcdef", Fill: "#fedcba", Badge: "#654321"})
				if j == 0 && !more {
					t.Fatal(ic.Name(), "did not animate")
				}
				if bytes.Contains(svg, []byte("@")) || bytes.Contains(svg, []byte("var(")) {
					t.Fatal(ic.Name(), "unresolved slot")
				}
				if _, err := core.ParseSVG(svg); err != nil {
					t.Fatal(ic.Name(), err)
				}
			}
		}
	}
}

// Theme colors draw as the literal colors they are in the theme shown, and follow it as it changes, at rest and while the icon moves.
func TestThemeColors(t *testing.T) {
	palette := func(dark bool) core.Palette {
		var p core.Palette
		nsgotest.Start(t, func(cx *core.Scope) core.Node { p = cx.Palette(); return core.View{} }, nsgotest.Environment(core.Environment{Dark: dark}))
		return p
	}
	show := func(ink, fill core.Color, dark bool) *nsgotest.App {
		return nsgotest.Start(t, func(*core.Scope) core.Node {
			return Camera().View(Options{Size: 48, Variant: SolidTint, Color: ink, FillColor: fill, TestID: "icon"})
		}, nsgotest.Size(80, 80), nsgotest.Environment(core.Environment{Dark: dark}))
	}
	drawing := func(app *nsgotest.App) string { return fmt.Sprint(app.Find("id:icon").Children[0].Ops) }
	light, dark := palette(false), palette(true)
	app := show(core.ColorText, core.ColorAccent, false)
	rest := drawing(app)
	if rest == "[]" || rest != drawing(show(light.Text, light.Accent, false)) {
		t.Fatal("the icon is not in the light theme's colors")
	}
	app.SetEnvironment(core.Environment{Dark: true})
	app.Advance(0)
	want := show(dark.Text, dark.Accent, true)
	if got := drawing(app); got == rest || got != drawing(want) {
		t.Fatal("the icon did not follow the theme to its dark colors")
	}
	for _, a := range []*nsgotest.App{app, want} {
		a.Hover("id:icon")
		a.Advance(175 * time.Millisecond)
	}
	if drawing(app) != drawing(want) {
		t.Fatal("the moving icon is not in the dark theme's colors")
	}
}
