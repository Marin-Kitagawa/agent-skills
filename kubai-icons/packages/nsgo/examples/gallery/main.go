// Command gallery shows the icons in an NSGo window: pick a category, an accent and the soft look, and move the mouse over an icon to play its motion.
//
//	go run github.com/kubai087/kubai-icons/packages/nsgo/examples/gallery@latest
package main

import (
	"github.com/kubai087/kubai-icons/packages/nsgo/all"
	"github.com/kubai087/kubai-icons/packages/nsgo/kubai"
	"github.com/nsgo-dev/nsgo"
	"github.com/nsgo-dev/nsgo/core"
)

func main() { nsgo.Run(Root, nsgo.WindowSize(960, 720)) }

// Accents are the colours the gallery offers, the default blue first.
var Accents = []core.Color{kubai.DefaultColor, core.RGB(0x8B5CF6), core.RGB(0xEC4899), core.RGB(0xF59E0B), core.RGB(0x10B981), core.RGB(0x64748B)}

// Root is the gallery's window.
func Root(cx *core.Scope) core.Node {
	category := core.NewSignal(cx, all.Categories[0].ID)
	accent := core.NewSignal(cx, kubai.DefaultColor)
	soft := core.NewSignal(cx, false)

	chips := make([]core.Node, 0, len(all.Categories))
	for _, c := range all.Categories {
		chips = append(chips, core.View{
			ClassFunc: func() string {
				if category.Get() == c.ID {
					return "px-3 py-1 rounded-full bg-slate-900 dark:bg-white"
				}
				return "px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800"
			},
			OnPress: func(core.PressEvent) { category.Set(c.ID) },
			TestID:  "category-" + c.ID,
			Children: []core.Node{core.Text{Content: c.En, ClassFunc: func() string {
				if category.Get() == c.ID {
					return "text-sm text-white dark:text-slate-900"
				}
				return "text-sm text-slate-700 dark:text-slate-200"
			}}},
		})
	}
	swatches := make([]core.Node, 0, len(Accents)+1)
	for i, a := range Accents {
		swatches = append(swatches, core.View{
			Style: core.Style{Width: core.Pt(22), Height: core.Pt(22), CornerRadius: 11, Background: a},
			StyleFunc: func() core.Style {
				if accent.Get() == a {
					return core.Style{BorderWidth: 2, BorderColor: core.RGB(0x0F172A)}
				}
				return core.Style{}
			},
			OnPress: func(core.PressEvent) { accent.Set(a) },
			TestID:  "accent-" + string(rune('0'+i)),
		})
	}
	swatches = append(swatches, core.View{
		Class:   "ml-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800",
		OnPress: func(core.PressEvent) { soft.Set(!soft.Get()) },
		TestID:  "soft",
		Children: []core.Node{core.Text{Class: "text-sm text-slate-700 dark:text-slate-200", ContentFunc: func() string {
			if soft.Get() {
				return "Soft"
			}
			return "Color"
		}}},
	})

	bases := func() []all.Entry {
		var out []all.Entry
		for _, e := range all.Entries {
			if e.Base == e.Name && e.Category == category.Get() {
				out = append(out, e)
			}
		}
		return out
	}
	grid := core.Dynamic(func(cx *core.Scope) core.Node {
		variant := kubai.Color
		if soft.Get() {
			variant = kubai.Soft
		}
		return core.View{Class: "flex-row flex-wrap gap-2 p-4", Children: []core.Node{
			core.Each(bases, func(e all.Entry) string { return e.Name }, func(cx *core.Scope, item func() all.Entry, _ func() int) core.Node {
				e := item()
				return core.View{Class: "w-28 items-center gap-2 py-3", TestID: "tile-" + e.Name, Children: []core.Node{
					e.Icon().View(kubai.Options{Size: 40, ColorFunc: accent.Get, Variant: variant, Label: e.Name, TestID: "icon-" + e.Name}),
					core.Text{Content: e.Name, Class: "text-xs text-slate-500 dark:text-slate-400 line-clamp-1"},
				}}
			}),
		}}
	})

	return core.View{Class: "size-full bg-white dark:bg-slate-950", Children: []core.Node{
		core.View{Class: "px-4 pt-4 gap-3", Children: []core.Node{
			core.View{Class: "flex-row items-center gap-3", Children: []core.Node{
				kubai.Sparkles().View(kubai.Options{Size: 28, ColorFunc: accent.Get}),
				core.Text{Content: "Kubai Icons for NSGo", Class: "text-xl font-semibold text-slate-900 dark:text-white"},
				core.Text{Content: kubai.Version, Class: "text-sm text-slate-400"},
			}},
			core.View{Class: "flex-row items-center gap-2", Children: swatches},
			core.Scroll{Horizontal: true, HideIndicator: true, Children: []core.Node{core.View{Class: "flex-row gap-2 pb-2", Children: chips}}},
		}},
		core.Scroll{Class: "flex-1", Children: []core.Node{grid}},
	}}
}
