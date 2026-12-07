// object bg_thing (index 10)
// sprite: sprite11
// mask: -1
// parent: -100
// solid=0 visible=1 depth=100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
randomize()
my_speed=6+random(3)
if x>0 and x<640
{
image_index=round(random(4))
}
else
{
if x<=0 image_index=2-round(random(2))
if x>=640 image_index=2+round(random(2))
}
add=0
image_blend=c64_brown
image_speed=0
image_xscale=2
image_yscale=4
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
//if !instance_exists(player) image_blend=c64_orange else image_blend=c64_brown
if add=0
{
if y+lengthdir_y(32,image_index*45)>0 {my_id=instance_create(x+lengthdir_x(16,image_index*45),y+lengthdir_y(32,image_index*45),object_index) my_id.my_speed=my_speed add=1}
}
if y>544 instance_destroy()
y+=my_speed
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
