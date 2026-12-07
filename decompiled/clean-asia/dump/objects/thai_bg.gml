// object thai_bg (index 0)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1000 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
on=0
image_angle=random(180)
if x<0 image_angle=90-random(90)
if x>room_width image_angle=90+random(90)
v=random(255)
if v<105 v=105
image_yscale=v/255
image_blend=make_color_hsv(0,0,v)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y>-16 and on=0 
{
my_id=instance_create(x+lengthdir_x(96*image_xscale,image_angle),y+lengthdir_y(96*image_xscale,image_angle),object_index) 
my_id.v=v-5+random(10)
if my_id.v<105 my_id.v=105
if my_id.v>255 my_id.v=255
my_id.depth=260-my_id.v
my_id.image_yscale=my_id.v/255
my_id.image_xscale=my_id.v/255
my_id.image_blend=make_color_hsv(0,0,my_id.v)
on=1
}
y+=6*image_yscale
if y>room_height+96 instance_destroy()
// --- end code ---
