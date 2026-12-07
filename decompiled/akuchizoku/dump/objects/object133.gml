// object object133 (index 133)
// sprite: sprite183
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
hspeed=-8-random(24)
image_xscale=4
image_yscale=4
image_speed=0
image_index=random(4)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if x<-100 
{
x=700
y=random(480)
hspeed=-8-random(24)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
