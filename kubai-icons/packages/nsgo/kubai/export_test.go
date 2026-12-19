package kubai

import "github.com/nsgo-dev/nsgo/core"

// Pose returns the icon at hover progress v and toggle progress a in the default colours, parsed.
func (ic *Icon) Pose(v, a float64, out bool) *core.SVG {
	return ic.frame(ic.paint(Options{}), v, a, out)
}

// Markup returns the SVG document of the pose.
func (ic *Icon) Markup(v float64) string {
	return ic.markup(ic.paint(Options{}), v, 0, false)
}

// Layers returns, for each layer of the pose at hover progress v in the default colours, whether it casts the drop shadow, and parses the layers as View draws them.
func (ic *Icon) Layers(v float64) []bool {
	p := ic.paint(Options{})
	_, ls := splitLayers(ic.pose(p, newFrameKey(p, v, 0, false)))
	out := make([]bool, len(ls))
	for i, l := range ls {
		ic.layer(p, v, 0, false, i)
		out[i] = l.shadow
	}
	return out
}

// RawMarkup returns the markup of the pose at hover progress v in the default colours, layer markers included.
func (ic *Icon) RawMarkup(v float64) string {
	p := ic.paint(Options{})
	return ic.pose(p, newFrameKey(p, v, 0, false))
}
