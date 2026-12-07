// object arm (index 8)
// sprite: sprite8
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
image_speed=0.25
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if speed>0
{
if image_xscale>0 image_xscale-=0.1 else instance_destroy()
image_yscale=image_xscale
image_angle+=hspeed
}
image_blend=merge_color(background_color,c_white,0.15)
// --- end code ---
