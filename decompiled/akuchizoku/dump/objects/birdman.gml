// object birdman (index 60)
// sprite: birdman_spr
// mask: chopper_msk
// parent: player_obj
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
reload=0
image_speed=0.175
my_id2=instance_create(x+40,y,bird_aim)
my_id2.my_y=-20
my_id1=instance_create(x+40,y,bird_aim)
my_id1.my_y=0
my_id1.my_x=20
my_id3=instance_create(x+40,y,bird_aim)
my_id3.my_y=20
invincible=160
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if invincible>0 invincible-=1
y+=lengthdir_x(0.75,360*(image_index*(1/10)))
if reload>0 reload-=1
if !keyboard_check(vk_down) and !keyboard_check(vk_up) image_speed=0.175
if y>416 
{
sound_play(playerdie)
instance_destroy()
with option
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
}
dir=0
repeat (12)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
}
// --- end code ---

// ===== EVENT: collision with enemy_shot (type=4, subtype=9) =====
// --- code action ---
sound_play(playerdie)
instance_destroy()
with option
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
}
dir=0
repeat (12)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=8) =====
// --- code action ---
if other.energie<=0 exit
sound_play(playerdie)
instance_destroy()
with option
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
}
dir=0
repeat (12)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if reload=0
{
my_id=instance_create(x+40,y,bullet)
my_id.hspeed=12
my_id.direction-=-4+random(8)
reload=8
sound_play(shoot)
}
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if speed>0 exit
y+=3
image_speed=0.15
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if speed>0 exit
if x>624 x+=3
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if speed>0 exit
if y>16 y-=3
image_speed=0.225
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if speed>0 exit
if x>16 x-=3
// --- end code ---

// ===== EVENT: other intersect_boundary (type=7, subtype=1) =====
// --- code action ---
x=xprevious
y=yprevious
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if frac(invincible*0.5)=0 draw_sprite_snap()
// --- end code ---

// ===== EVENT: keypress X (type=9, subtype=88) =====
// --- code action ---
if my_id1.on=0 and my_id1.speed=0
{
my_id1.find_enemy=1
my_id1.hspeed=16
my_id1.reload=30
exit
}
if my_id2.on=0 and my_id2.speed=0
{
my_id2.find_enemy=1
my_id2.hspeed=16
my_id2.reload=30
exit
}
if my_id3.on=0 and my_id3.speed=0
{
my_id3.find_enemy=1
my_id3.hspeed=16
my_id3.reload=30
exit
}
// --- end code ---

// ===== EVENT: keypress C (type=9, subtype=67) =====
// --- code action ---
if my_id1.find_enemy=1 
{
my_id1.find_enemy=0
exit
}
if my_id2.find_enemy=1 
{
my_id2.find_enemy=0
exit
}
if my_id3.find_enemy=1 
{
my_id3.find_enemy=0
exit
}
// --- end code ---
