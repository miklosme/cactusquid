// object blood_missile (index 47)
// sprite: missile2_spr
// mask: -1
// parent: enemy_shot
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
on=0
reload=10
target=-123
home=75
image_speed=0.1
image_xscale=4
image_yscale=4
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 {reload-=1 exit}
gravity=0
image_speed=0
image_index=round(direction/45)
if round(random(1.5))=0 instance_create(x,y,redsmoke)
if home>0 
{
home-=1
if instance_exists(player_obj)
{
motion_add(point_direction(x,y,player_obj.x,player_obj.y),0.125)
}
else
{
motion_add(180,0.125)
}
}
else {if speed<4 speed+=0.125}
if y>448
{
instance_destroy()
dir=random(360)
repeat (5)
{
my_id=instance_create(x,y,redsmoke)
my_id.direction=dir
my_id.speed=1
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/5
}
sound_play(hitsplode)
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if home=0 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
