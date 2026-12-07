// object enemysoldier (index 17)
// sprite: sprEnemySoldier
// mask: maskSoldier
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2
energie=0
alarm[0]=1
my_vspeed=0
my_hspeed=0
image_blend=c_green
reload=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if !instance_exists(player) exit
target=instance_nearest(x,y,player)

chance=round(random(1))
if chance=0 {if target.y<y my_vspeed=-0.25 else my_vspeed=0.25 my_hspeed=0}
if chance=1 {if target.x<x my_hspeed=-0.25 else my_hspeed=0.25 my_vspeed=0}
alarm[0]=30
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player) or !instance_exists(castle) {image_speed=0 exit}
target=instance_nearest(x,y,player)
if target.x<x
{
sprite_index=sprEnemySoldier
if target.x>x-80 and target.x<x and target.y>y-5 and target.y<y+5 
{
image_index=0
if reload>0 {reload-=1 exit} else
{
controller.sh1=1 
reload=120
my_id=instance_create(x-8,y,enemybullet)
my_id.hspeed=-2
my_id.image_blend=c_lime
}
}
}
else
{
sprite_index=sprPlayer
if target.x<x+80 and target.x>x and target.y>y-5 and target.y<y+5 
{
image_index=0
if reload>0 {reload-=1 exit} else
{
controller.sh1=1 
reload=120
my_id=instance_create(x+13,y,enemybullet)
my_id.hspeed=2
my_id.image_blend=c_lime
}
}
}

if place_free(x+my_hspeed,y) x+=my_hspeed else {alarm[0]=1 my_hspeed=0} 
if place_free(x,y+my_vspeed) y+=my_vspeed else {alarm[0]=1 my_vspeed=0}
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=3) =====
// --- code action ---
instance_destroy()
repeat (5) {my_id=instance_create(x,y,miniexplosion) my_id.image_blend=c_red my_id.image_speed=0.5}
controller.combotime=100
sound_play(kill)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_my_sprite()
// --- end code ---
