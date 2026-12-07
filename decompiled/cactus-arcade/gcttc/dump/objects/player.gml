// object player (index 0)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
image_blend=c_white
active=0
start=0
alarm[0]=120
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
dir=0
repeat (36)
{
my_i=instance_create(x,y,particle)
my_i.direction=dir
my_i.speed=1+random(2)
dir+=10
}
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
start=1
active=1
instance_create(mouse_x,mouse_y,cursor)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
interface.my_text="I can sense another lost soul#I better go help it!"
interface.time=180
alarm[1]=180
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if the_soul.message>=20 {active=0 with cursor instance_destroy()}
if active=1
{
if speed>4 speed=4
if speed>0.4 
{
my_i=instance_create(x-4+random(8),y-4+random(8),particle)
my_i.image_blend=image_blend
}
if !keyboard_check(vk_left) and !keyboard_check(vk_right) and !keyboard_check(vk_up) and !keyboard_check(vk_down)
{
if speed>0 speed-=0.2 else speed=0
}
}
else 
{
if start=1
{
direction=point_direction(x,y,head.x,head.y)
if speed<1 speed+=0.01
}
}
image_angle+=hspeed+vspeed
// --- end code ---

// ===== EVENT: collision with head (type=4, subtype=19) =====
// --- code action ---
if active=0
{
other.image_index=1
with cursor instance_destroy()
instance_destroy()
view_object[0]=shirt
head.vspeed=-1
shirt.vspeed=-1
pants.vspeed=-1
shoes.vspeed=-1
}
// --- end code ---

// ===== EVENT: collision with button (type=4, subtype=11) =====
// --- code action ---
if other.image_index=0
{
with button image_index=0
other.image_index=1
crystal.image_blend=other.image_blend
}
move_bounce_solid(0)
// --- end code ---

// ===== EVENT: collision with transparent (type=4, subtype=9) =====
// --- code action ---
if image_blend=other.image_blend {other.hit=1 other.solid=0} else move_bounce_solid(0)
// --- end code ---

// ===== EVENT: collision with crystal (type=4, subtype=3) =====
// --- code action ---
image_blend=other.image_blend
// --- end code ---

// ===== EVENT: collision with block (type=4, subtype=2) =====
action_bounce(0, 0);

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if active=0 exit
motion_add(270,0.1)
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if active=0 exit
motion_add(0,0.1)
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if active=0 exit
motion_add(90,0.1)
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if active=0 exit
motion_add(180,0.1)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if image_blend=c_yellow
{
dir=point_direction(x,y,mouse_x,mouse_y)
draw_set_blend_mode(bm_add)
draw_triangle_color(x,y,x+lengthdir_x(360,dir-20),y+lengthdir_y(360,dir-20),x+lengthdir_x(360,dir+20),y+lengthdir_y(360,dir+20),c_yellow,c_black,c_black,0)
draw_set_blend_mode(bm_normal)
}
draw_my_sprite()
// --- end code ---
