// object brainy (index 2)
// sprite: sprite2
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
energie=6
image_speed=0
start_x=x
my_dir=90
vspeed=2
y=-12*8
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if frac(image_index)=0 and image_speed>0
{
instance_create(x-(12*8)+random(24*8),y-(12*8)+random(24*8),explosion)
instance_create(x-(12*8)+random(24*8),y-(12*8)+random(24*8),smoke)
}
x=start_x+lengthdir_x(96,my_dir)
if image_speed=0 my_dir+=2
if y>room_width+32 instance_destroy()
if image_index=15 instance_destroy()
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=1) =====
// --- code action ---
with other {instance_destroy() instance_create(x,y,explosion)}
energie-=1 
if energie<1 {image_speed=0.25 vspeed=1}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if image_index<16 draw_snap()
// --- end code ---
