// object powerup (index 31)
// sprite: sprite19
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
type=floor(random(5))
life=600
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(type*55,random(255),255)
image_xscale=2+lengthdir_y(0.5,image_angle)
image_yscale=image_xscale
image_angle-=3
if life>0 life-=1 else instance_destroy()
if instance_exists(player)
{
if point_distance(x,y,player.x,player.y)<120
{
friction=0
speed=16
direction=point_direction(x,y,player.x,player.y)
}
else friction=0.2
}
// --- end code ---

// ===== EVENT: collision with player (type=4, subtype=0) =====
// --- code action ---
instance_destroy()
sound_play(psound)
dir=0
repeat (20)
{
my_id=instance_create(x,y,blood)
my_id.image_blend=c_yellow
my_id.direction=dir
my_id.speed=10
my_id.image_angle=dir
dir+=18
}
if type=0 {global.home=1 player.alarm[0]=1200}
if type=1 {global.speedup=0.5 player.alarm[1]=1000}
if type=2 {global.weak=1 player.alarm[2]=800}
if type=3 {global.explup=1 player.alarm[3]=1000}
if type=4 {global.bounce=1 player.alarm[4]=1200}
// --- end code ---
