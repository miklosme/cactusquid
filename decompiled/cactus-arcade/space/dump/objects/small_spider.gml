// object small_spider (index 18)
// sprite: sprite13
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
vspeed=1
energie=1
image_xscale=8
image_yscale=8
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if frac(image_index)=0 and image_speed>0
{
instance_create(x-(12*8)+random(24*8),y-(12*8)+random(24*8),explosion)
instance_create(x-(12*8)+random(24*8),y-(12*8)+random(24*8),smoke)
}
if y>room_width+32 instance_destroy()
if image_index=15 instance_destroy()
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=1) =====
// --- code action ---
with other {instance_destroy() instance_create(x,y,explosion)}
instance_destroy()
instance_create(x,y,explosion)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if image_index<16 draw_snap()
// --- end code ---
