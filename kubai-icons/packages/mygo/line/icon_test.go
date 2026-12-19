package line

import (
	"bytes"
	"github.com/egoist/mygo/ui"
	"github.com/kubai087/kubai-icons/packages/mygo/internal/flat"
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
				if _, err := ui.ParseSVG(svg); err != nil {
					t.Fatal(ic.Name(), err)
				}
			}
		}
	}
}

func TestView(t *testing.T) {
	tt := ui.NewTesterWith(func(c *ui.Context) { Camera().View(c, Options{}) }, 24, 24, ui.TesterOptions{})
	before := tt.Image()
	tt.Move(12, 12)
	tt.Advance(180 * time.Millisecond)
	if bytes.Equal(before.Pix, tt.Image().Pix) {
		t.Fatal("no hover motion")
	}
}
