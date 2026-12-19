package main

import (
	"testing"

	"github.com/kubai087/kubai-icons/packages/nsgo/kubai"
	"github.com/nsgo-dev/nsgo/nsgotest"
)

// TestMain hands the main thread to the platform under nsgo test -target.
func TestMain(m *testing.M) { nsgotest.Main(m) }

// The gallery opens on its first category, switches category, accent and look, and plays an icon's motion under the mouse; under nsgo test -target it saves screenshots of each.
func TestGallery(t *testing.T) {
	app := nsgotest.Start(t, Root, nsgotest.Size(960, 720))
	if app.Find("id:icon-folder") == nil {
		t.Fatal("the gallery does not open on a category with the folder")
	}
	app.Screenshot("rest")
	app.Hover("id:icon-folder")
	app.Advance(kubai.Motion / 2)
	app.Screenshot("hover-mid")
	app.Advance(kubai.Motion)
	app.Screenshot("hover")
	app.Press("id:accent-2")
	app.Press("id:soft")
	app.Screenshot("soft-pink")
	app.Press("id:category-food")
	app.Advance(kubai.Motion)
	if app.Find("id:icon-rice-bowl") == nil {
		t.Fatal("the food category has no rice bowl")
	}
	app.Screenshot("food")
}
