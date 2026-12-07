// object objDisappear (index 28)
// sprite: sprPlayerAppear
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=1
image_yscale=1
image_blend=c_white
global.win=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_xscale<10.5 image_xscale+=0.5 else {
instance_destroy()
}
image_yscale=image_xscale
image_blend=merge_color(c_white,c_black,1-((image_xscale-1)*0.1))
image_alpha=11-image_xscale
// --- end code ---
