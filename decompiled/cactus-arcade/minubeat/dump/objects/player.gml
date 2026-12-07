// object player (index 0)
// sprite: sprite0
// mask: sprite17
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
draw_x=0
draw_y=0
reload=0
dead=0
repeat (16)
{
my_id=instance_create(x-24+random(48),y-24+random(48),explosion)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(4)
}
timedir=0
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if dead=1 speed=0
if gameplay.bossfight=1 {if !instance_exists(boss) speed=0}
image_angle=-hspeed*8
if image_xscale>1 image_xscale-=0.02
image_yscale=image_xscale
if !keyboard_check(vk_left) and !keyboard_check(vk_right)
{
if hspeed>1 hspeed-=1 else {if hspeed<0 hspeed+=1 else hspeed=0}
}
if !keyboard_check(vk_up) and !keyboard_check(vk_down)
{
if vspeed>1 vspeed-=1 else {if vspeed<0 vspeed+=1 else vspeed=0}
}
if reload>0 reload-=1
if dead=1
{
if gameplay.alarm[0]=1 or gameplay.alarm[0]=20
{
repeat (16)
{
my_id=instance_create(x-24+random(48),y-24+random(48),explosion)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(4)
}
sound_play(pow)
instance_destroy()
}
else if round(random(1)) {my_id=instance_create(x-24+random(48),y-24+random(48),explosion) my_id.sprite_index=exp1}
}
if instance_exists(boss) {if boss.energie>0 timedir+=0.1} else {if gameplay.bossfight=0 timedir+=0.1}
if timedir>=360 {dead=1}
// --- end code ---

// ===== EVENT: collision with ebullet (type=4, subtype=10) =====
// --- code action ---
dead=1
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=6) =====
// --- code action ---
dead=1
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if reload>0 exit
if frac(gameplay.alarm[0]*0.1)=0
{
sound_play(tick)
dir=90-15
repeat (4)
{
my_id=instance_create(x+lengthdir_x(16,dir+image_angle),y+lengthdir_y(16,dir+image_angle),bullet)
my_id.direction=dir+image_angle
my_id.image_angle=dir+image_angle
my_id.speed=12
dir+=10
}
}
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
motion_add(270,1)
if speed>6 speed=6
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
motion_add(0,1)
if speed>6 speed=6
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
motion_add(90,1)
if speed>6 speed=6
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
motion_add(180,1)
if speed>6 speed=6
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if x<16 {if hspeed<0 hspeed=0 x=16}
if y<16 {if vspeed<0 vspeed=0 y=16}
if x>624 {if hspeed>0 hspeed=0 x=624}
if y>464 {if vspeed>0 vspeed=0 y=464}
draw_sprite_ext(sprite_index,global.inverted,x+draw_x,y+draw_y,image_xscale,image_yscale,image_angle-0.1+random(0.2),image_blend,image_alpha)
draw_sprite_ext(sprite19,global.inverted,x+draw_x,y+draw_y,image_xscale,image_yscale,image_angle-timedir-0.1+random(0.2),c_white,1)
draw_x+=-0.1+random(0.2)
draw_y+=-0.1+random(0.2)
if round(random(20))=2 draw_x=0
if round(random(20))=2 draw_y=0
// --- end code ---

// ===== EVENT: keypress X (type=9, subtype=88) =====
// --- code action ---
if reload>0 {reload=30 exit}
if gameplay.alarm[0]<5 or gameplay.alarm[0]>34 
{
reload=30
dir=image_angle+240
repeat(4)
{
my_id=instance_create(x,y,bomb)
my_id.direction=dir
my_id.speed=5
dir+=20
}
sound_play(shootsnd)
}
else reload=30
// --- end code ---

// ===== EVENT: keypress C (type=9, subtype=67) =====
// --- code action ---
if reload>0 {reload=30 exit}
if gameplay.alarm[0]<5 or gameplay.alarm[0]>34 
{
reload=15
global.my_x=x
global.my_y=y
if instance_exists(ebullet) sound_play(destroysnd)
with ebullet
{
instance_destroy() my_id=instance_create(x,y,explosion) my_id.sprite_index=exp1
}
}
else reload=30
// --- end code ---
