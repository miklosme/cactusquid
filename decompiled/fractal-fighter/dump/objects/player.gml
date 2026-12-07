// object player (index 5)
// sprite: player_spr
// mask: sprite7
// parent: -100
// solid=0 visible=1 depth=-8 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
reload=0
image_index=3
image_speed=0
invisible=100
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1
if invisible>0 {if visible=1 visible=0 else visible=1 invisible-=1} else visible=1
if !keyboard_check(vk_left) and !keyboard_check(vk_right) {if image_index<3 image_index+=0.25 if image_index>3 image_index-=0.25}
// --- end code ---

// ===== EVENT: collision with enemy_laser (type=4, subtype=12) =====
// --- code action ---
if invisible>0 exit
instance_destroy()
dir=0
sound_play(expl1)
menu.shake=8
repeat (12)
{
my_id=instance_create(x,y,blip)
my_id.direction=dir
my_id.speed=3
dir+=30
}
menu.gameover=0
if menu.my_lives>0 
{
my_id=instance_create(320,615,player)
my_id.vspeed=-4
my_id.friction=0.125
menu.my_lives-=1
}
// --- end code ---

// ===== EVENT: collision with hbullet (type=4, subtype=11) =====
// --- code action ---
if invisible>0 exit
instance_destroy()
dir=0
sound_play(expl1)
menu.shake=8
repeat (12)
{
my_id=instance_create(x,y,blip)
my_id.direction=dir
my_id.speed=3
dir+=30
}
menu.gameover=0
if menu.my_lives>0 
{
my_id=instance_create(320,615,player)
my_id.vspeed=-4
my_id.friction=0.125
menu.my_lives-=1
}
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=3) =====
// --- code action ---
if invisible>0 exit
instance_destroy()
dir=0
sound_play(expl1)
menu.shake=8
repeat (12)
{
my_id=instance_create(x,y,blip)
my_id.direction=dir
my_id.speed=3
dir+=30
}
menu.gameover=0
if menu.my_lives>0 
{
my_id=instance_create(320,615,player)
my_id.vspeed=-4
my_id.friction=0.125
menu.my_lives-=1
}
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if reload=0
{
reload=5
my_id=instance_create(x-3,y-8,pbullet)
my_id.vspeed=-8
my_id=instance_create(x+3,y-8,pbullet)
my_id.vspeed=-8
sound_play(shoot_snd)
}
// --- end code ---

// ===== EVENT: keyboard X (type=5, subtype=88) =====
// --- code action ---
if reload=0
{
reload=40
instance_create(x,y-9,laser)
my_id=instance_create(x,y-9,blip)
my_id.image_blend=c_white
sound_play(laser_snd)
}
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if speed>0 or y+3>590 exit
y+=3
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if speed>0 or x+3>541 exit
x+=3
if image_index<6 image_index+=0.25
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if speed>0 or y-3<10 exit
y-=3
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if speed>0 or x-3<99 exit
x-=3
if image_index>0 image_index-=0.25
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y<-100 {instance_destroy()}
// --- end code ---

// ===== EVENT: keypress C (type=9, subtype=67) =====
// --- code action ---
if instance_exists(targetmark) exit
if instance_exists(gun)
{
target=nearest_gun() 
if target>0 {with target {my_id=instance_create(x,y,targetmark) my_id.master=id}}
exit
}
if !instance_exists(segment) exit
target=nearest_segment() 
if target>0
{
with target
{
if split=1 
{
my_id=instance_create(master.x+lengthdir_x(master.sprite_width*0.5,master.image_angle),master.y+lengthdir_y(master.sprite_width*0.5,master.image_angle),targetmark)
my_id.master=id
}
else
{
my_id=instance_create(x,y,targetmark) my_id.master=id
}
}
}
// --- end code ---
