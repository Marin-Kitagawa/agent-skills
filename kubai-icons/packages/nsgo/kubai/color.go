package kubai

import "github.com/nsgo-dev/nsgo/core"

// DefaultColor is the accent icons take when Options.Color is unset.
var DefaultColor = core.RGB(0x5393FF)

func colorRGB(c core.Color) rgb {
	r, g, b, _ := c.Components()
	return rgb{r * 255, g * 255, b * 255}
}

func coreColor(c rgb, alpha float32) core.Color {
	return core.RGBA(uint32(c[0]+0.5)<<16|uint32(c[1]+0.5)<<8|uint32(c[2]+0.5), alpha)
}
