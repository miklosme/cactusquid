// object boss3 (index 12)
// sprite: sprite12
// mask: -1
// parent: boss
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
reload=0
energie=100
image_speed=0
start_x=x
my_dir=90
start_y=-32
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if start_y<200 start_y+=4
if image_speed=0 my_dir+=2
x=320+lengthdir_x(192,my_dir)
y=start_y+lengthdir_y(120,my_dir)
if frac(image_index)=0 and image_speed>0
{
instance_create(x-(32*8)+random(64*8),y-(12*8)+random(24*8),explosion)
instance_create(x-(12*8)+random(24*8),y-(12*8)+random(24*8),explosion)
instance_create(x-(12*8)+random(24*8),y-(12*8)+random(24*8),smoke)
instance_create(x-(32*8)+random(64*8),y-(12*8)+random(24*8),smoke)
}
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=1) =====
// --- code action ---
with other {instance_destroy() instance_create(x,y,explosion)}
energie-=1 
if energie<1 image_speed=0.25
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
image_index=15 
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
