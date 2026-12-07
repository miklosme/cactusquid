// object objAppear (index 26)
// sprite: sprPlayerAppear
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=11
image_yscale=11
image_blend=c_white
sound_play(sndAppear)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_xscale>1.25 image_xscale-=0.25 else {
instance_destroy()
instance_create(x,y,objPlayer)
}
image_yscale=image_xscale
image_blend=merge_color(c_white,c_black,1-((image_xscale-1)*0.1))
// --- end code ---
