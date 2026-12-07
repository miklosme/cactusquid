// object powerup (index 17)
// sprite: sprite31
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2
make_color_hsv(random(255),255,255)
vspeed=1
image_xscale=8
image_yscale=8
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_index=0 image_blend=make_color_hsv(random(255),255,255)
// --- end code ---

// ===== EVENT: collision with player (type=4, subtype=0) =====
// --- code action ---
with player
{
if gun<bombs/2 and bombs/2<4 gun+=1 else bombs+=2
}
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
