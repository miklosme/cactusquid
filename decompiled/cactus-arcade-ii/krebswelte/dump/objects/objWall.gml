// object objWall (index 1)
// sprite: sprWall
// mask: -1
// parent: -100
// solid=1 visible=1 depth=2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
//alarm[0]=1
image_speed=0
image_blend=make_color_hsv(0,50,140)
energie=5
if x>=640 instance_destroy()
if y>=480 instance_destroy()
if x<0 instance_destroy()
if y<0 instance_destroy()
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if (!place_meeting(x,y,objPlayer)) and (!place_meeting(x,y,objNpc)) and (!place_meeting(x,y,objCancer)) 
{
dir=random(360)
number=16-random(10)
repeat number
{
my_id=instance_create(x+8,y+8,objSmoke)
my_id.direction=dir
my_id.speed=0.5+random(1)
my_id.friction=0.015
dir+=360/number
}
image_index-=5
solid=1
}
else {alarm[0]=2}
// --- end code ---

// ===== EVENT: collision with objWall (type=4, subtype=1) =====
// --- code action ---
if other.id>id instance_destroy()
// --- end code ---

// ===== EVENT: mouse left_button (type=6, subtype=0) =====
// --- code action ---
exit 
if image_index<5 image_index+=5
// --- end code ---
