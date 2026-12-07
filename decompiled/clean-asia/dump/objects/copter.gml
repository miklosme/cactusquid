// object copter (index 88)
// sprite: blimp
// mask: -1
// parent: new_enemy
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
h=0
vspeed=1
my_index=0
y-=100
if x<320 change_dir=0.5 else change_dir=-0.5
energie=10
my_dir=0
on=0
alarm[0]=100
reload=0
out=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
global.my_id=id
with big_new_bullet {if master=global.my_id speed=my_speed}
if out=1 exit
instance_create(x,y,explosion) 
instance_create(x,y,propeller_spin)
sound_play(expl2_snd)
repeat (32)
{
my_id=instance_create(x-20+random(40),y-20+random(40),chunks)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
}
instance_create(x,y,screen_shake)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if on=0 {alarm[0]=18 on=1} else {global.my_id=id on=0 alarm[0]=300 with big_new_bullet {if master=global.my_id speed=my_speed}}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(120,200,150+random(75))
image_angle=direction+90

if my_index<3.9 my_index+=0.2 else my_index=0
//if instance_exists(player) image_blend=make_color_hsv(0,255,255-(point_distance(x,y,player.x,player.y)/3)) else image_blend=make_color_hsv(0,255,255-(point_distance(x,y,320,400)/3))
if y>340 or vspeed<0 {if direction=90 or speed=0 nothing=1 else direction+=change_dir}
if y<-100 {if direction=90 {out=1 instance_destroy()}}
if on=1
{
my_dir+=10
speed=0
if reload>0 {reload-=1 exit}
my_id=instance_create(x+lengthdir_x(32,my_dir),y+lengthdir_y(32,my_dir),big_new_bullet)
my_id.direction=my_dir+5
my_id.master=id
my_id.my_speed=1.3
my_id=instance_create(x+lengthdir_x(32,my_dir),y+lengthdir_y(32,my_dir),big_new_bullet)
my_id.direction=my_dir-5
my_id.my_speed=1.3
my_id.master=id
my_id=instance_create(x+lengthdir_x(32,my_dir),y+lengthdir_y(32,my_dir),big_new_bullet)
my_id.direction=my_dir
my_id.my_speed=1.5
my_id.master=id
my_id=instance_create(x+lengthdir_x(32,my_dir-180),y+lengthdir_y(32,my_dir-180),big_new_bullet)
my_id.direction=my_dir+5-180
my_id.my_speed=1.3
my_id.master=id
my_id=instance_create(x+lengthdir_x(32,my_dir-180),y+lengthdir_y(32,my_dir-180),big_new_bullet)
my_id.direction=my_dir-5-180
my_id.my_speed=1.3
my_id.master=id
my_id=instance_create(x+lengthdir_x(32,my_dir-180),y+lengthdir_y(32,my_dir-180),big_new_bullet)
my_id.direction=my_dir-180
my_id.my_speed=1.5
my_id.master=id
reload=1
}
else {if speed<1 speed+=0.02}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
draw_sprite_ext(propeller_gun,image_index,x,y,image_xscale,image_yscale,my_dir,image_blend,image_alpha)
// --- end code ---
