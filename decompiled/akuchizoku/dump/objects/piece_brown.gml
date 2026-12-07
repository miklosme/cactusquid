// object piece_brown (index 128)
// sprite: brownspr
// mask: -1
// parent: piece
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
hit=1
weak=0
my_x=0
my_y=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
//if !instance_exists(piece_editor) exit
if hit=-1
{
hit=place_meeting(x,y,piece)
if hit>0
{
if id>hit instance_destroy()
}
}
//if round(random(3))=0 image_index=floor(random(13))
// --- end code ---

// ===== EVENT: collision with missile (type=4, subtype=7) =====
// --- code action ---
if gravity>0 exit
if master.weak=1 {my_id=instance_create(master.x,master.y,bullet) my_id.hspeed=10000}
with other
{
instance_destroy()
dir=random(360)
repeat (5)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=1
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/5
}
sound_play(hitsplode)
}
if visible=0 exit
global.my_x=other.x
global.my_y=other.y
repeat (3)
{
with piece
{
if point_distance(x,y,global.my_x,global.my_y)<=32
{
if image_xscale>1
{
shrink_piece()
}
else
{
instance_destroy()
if round(random(2)) my_id=instance_create(x,y,rblip) else my_id=instance_create(x,y,blood_splat)
my_id.direction=point_direction(global.my_x,global.my_y,x,y)
my_id.speed=random(4)
}
}
}
}
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=4) =====
// --- code action ---
if visible=0 {with other instance_destroy() instance_create(other.x,other.y,blip) exit}
if gravity>0 exit
if image_xscale>1
{
shrink_piece()
}
else
{
instance_destroy()
if round(random(2)) instance_create(x,y,rblip) else instance_create(x,y,blood_splat)
}
if master.weak=0 {with other instance_destroy()} else {with other {if round(random(1))=0 instance_destroy()}}
// --- end code ---

// ===== EVENT: mouse right_button (type=6, subtype=1) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if gravity>0 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if !instance_exists(boss) {if instance_exists(master) {x=master.x+my_x y=master.y+my_y}}
image_index=shade
draw_sprite_snap()
// --- end code ---
