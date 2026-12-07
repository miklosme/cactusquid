// object crab_fighter (index 19)
// sprite: sprite7
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
energie=4
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_speed=0
{
if x<target_x-4 x+=8 else {if x>target_x+5 x-=8 else {if image_speed=0 vspeed=8}}
}
if y>room_width+40 instance_destroy()
if image_index=15 instance_destroy()
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=1) =====
// --- code action ---
with other {instance_destroy() instance_create(x,y,explosion)}
energie-=1 
if energie<1 {image_speed=0.5 vspeed=0}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
