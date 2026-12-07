// object details (index 73)
// sprite: sprite55
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
on=0
start_y=y
y=485
my_dir=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if on=0
{
if y>start_y 
{
vspeed=-point_distance(x,y,x,362)/10
if vspeed>-1 vspeed=-1
}
else 
{
vspeed=0
}
}
else
{
if y<2000
{
gravity=0.2 gravity_direction=270
}
else instance_destroy()
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite(sprite_index,image_index,x,y+lengthdir_y(8,my_dir))
my_dir+=3
// --- end code ---
