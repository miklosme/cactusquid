// object player (index 0)
// sprite: legs
// mask: ball2
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
image_speed=0
h=0
background_color=make_color_hsv(h,255,255)
reload=0
friction=0.2
vdir=180
weapon=0
ammo=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
court.alarm[1]=60
// --- end code ---

// ===== EVENT: alarm[5] (type=2, subtype=5) =====
// --- code action ---
weapon=0
// --- end code ---

// ===== EVENT: alarm[4] (type=2, subtype=4) =====
// --- code action ---
global.bounce=0
// --- end code ---

// ===== EVENT: alarm[3] (type=2, subtype=3) =====
// --- code action ---
global.explup=0
// --- end code ---

// ===== EVENT: alarm[2] (type=2, subtype=2) =====
// --- code action ---
global.weak=0
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
global.speedup=1
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
global.home=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if ammo>0 ammo-=0.1 else weapon=0
if global.weak=1 {with enemy energie=0}
if reload>0 reload-=1
image_angle=point_direction(x,y,mouse_x,mouse_y)
h+=1
vdir+=0.1
background_color=make_color_hsv(h,25,255)
if round(random(10))=2 background_color=make_color_hsv(random(255),random(55),255)
image_blend=merge_color(background_color,c_white,0.15)
if !keyboard_check(ord('A')) and !keyboard_check(ord('D')) and !keyboard_check(ord('S')) and !keyboard_check(ord('W')) image_speed=0
// --- end code ---

// ===== EVENT: collision with ball (type=4, subtype=12) =====
// --- code action ---
motion_add(point_direction(other.x,other.y,x,y),0.35+other.speed*0.05)
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=10) =====
// --- code action ---
motion_add(point_direction(other.x,other.y,x,y),0.35+other.speed*0.05)
// --- end code ---

// ===== EVENT: collision with court (type=4, subtype=7) =====
// --- code action ---
instance_destroy()
court.rate=0.1
sound_play(explode)
repeat (50)
{
my_id=instance_create(x,y,blood_drop)
my_id.direction=random(360)
my_id.speed=random(6)
}
repeat (50)
{
my_id=instance_create(x,y,blood)
my_id.direction=random(360)
my_id.speed=random(6)
my_id.image_angle=my_id.direction
}
// --- end code ---

// ===== EVENT: keyboard W (type=5, subtype=87) =====
// --- code action ---
if place_free(x,y-6) y-=6
image_speed=0.5
// --- end code ---

// ===== EVENT: keyboard S (type=5, subtype=83) =====
// --- code action ---
if place_free(x,y+6) y+=6
image_speed=0.5
// --- end code ---

// ===== EVENT: keyboard D (type=5, subtype=68) =====
// --- code action ---
if place_free(x+6,y) x+=6
image_speed=0.5
// --- end code ---

// ===== EVENT: keyboard A (type=5, subtype=65) =====
// --- code action ---
if place_free(x-6,y) x-=6
image_speed=0.5
// --- end code ---

// ===== EVENT: mouse global_right_button (type=6, subtype=51) =====
// --- code action ---
if reload>0 exit
if weapon=0
{
reload=35*global.speedup
sound_play(shoot)
repeat (8)
{
my_id=instance_create(x+lengthdir_x(32,image_angle),y+lengthdir_y(32,image_angle),bullet)
my_id.direction=image_angle-3+random(6)
my_id.speed=20+random(8)
}
}
if weapon=1
{
sound_play(flamesnd)
if ammo>0 ammo-=1 else weapon=0
reload=5
my_id=instance_create(x+lengthdir_x(32,image_angle),y+lengthdir_y(32,image_angle),flame)
my_id.speed=6+random(2)
my_id.direction=image_angle
}
if weapon=2
{
sound_play(shoot2)
if ammo>0 ammo-=1 else weapon=0
reload=15
my_id=instance_create(x+lengthdir_x(32,image_angle),y+lengthdir_y(32,image_angle),grenade)
my_id.speed=20-random(10)
my_id.direction=image_angle-5+random(10)
}
// --- end code ---

// ===== EVENT: mouse global_left_button (type=6, subtype=50) =====
// --- code action ---

if reload>0 exit
if weapon=0
{
reload=5*global.speedup
sound_play(shoot2)
my_id=instance_create(x+lengthdir_x(32,image_angle),y+lengthdir_y(32,image_angle),bullet)
my_id.direction=image_angle-3+random(6)
my_id.speed=20+random(8)
}
if weapon=1
{
if ammo>0 ammo-=1 else weapon=0
reload=3
my_id=instance_create(x+lengthdir_x(48,image_angle),y+lengthdir_y(48,image_angle),laser)
}
if weapon=2
{
sound_play(shoot)
if ammo>0 ammo-=1 else weapon=0
reload=20
my_id=instance_create(x+lengthdir_x(32,image_angle),y+lengthdir_y(32,image_angle),rocket)
my_id.direction=image_angle-3+random(6)
my_id.speed=18+random(3)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---

draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
draw_sprite_ext(torso,weapon,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
