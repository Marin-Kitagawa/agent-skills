package kubai

import "github.com/egoist/mygo/ui"

// DefaultColor is the accent icons take when Options.Color is unset.
var DefaultColor = ui.Hex(defaultHex)

func colorRGB(c ui.Color) rgb { return rgb{float64(c.R), float64(c.G), float64(c.B)} }
