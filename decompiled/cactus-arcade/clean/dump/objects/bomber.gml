// object bomber (index 105)
// sprite: bomber_fire
// mask: bomber_spr
// parent: new_enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
vspeed=1
image_speed=0.25
y-=100
if x<320 change_dir=1 else change_dir=-1
energie=25
reload=20
h=0
out=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if out=1 exit
instance_create(x,y,smaller_explosion) 
sound_play(expl2_snd)
instance_create(x,y,screen_shake)
repeat (32)
{
my_id=instance_create(x-20+random(40),y-20+random(40),chunks)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle=direction
image_blend=make_color_hsv(120,200,150+random(75))
if reload=0
{
reload=15
my_id=instance_create(x+lengthdir_x(22,direction)+lengthdir_x(26,direction-90),y+lengthdir_y(22,direction)+lengthdir_y(26,direction-90),big_new_bullet)
my_id.direction=direction-90
my_id.speed=2
my_id=instance_create(x+lengthdir_x(22,direction)+lengthdir_x(26,direction-90),y+lengthdir_y(22,direction)+lengthdir_y(26,direction-90),big_new_bullet)
my_id.direction=direction-80
my_id.speed=2
my_id=instance_create(x+lengthdir_x(22,direction)+lengthdir_x(26,direction-90),y+lengthdir_y(22,direction)+lengthdir_y(26,direction-90),big_new_bullet)
my_id.direction=direction-100
my_id.speed=2
my_id=instance_create(x+lengthdir_x(22,direction)+lengthdir_x(26,direction-90),y+lengthdir_y(22,direction)+lengthdir_y(26,direction-90),big_new_bullet)
my_id.direction=direction-70
my_id.speed=2
my_id=instance_create(x+lengthdir_x(22,direction)+lengthdir_x(26,direction-90),y+lengthdir_y(22,direction)+lengthdir_y(26,direction-90),big_new_bullet)
my_id.direction=direction-110
my_id.speed=2
my_id=instance_create(x+lengthdir_x(22,direction)+lengthdir_x(26,direction+90),y+lengthdir_y(22,direction)+lengthdir_y(26,direction+90),big_new_bullet)
my_id.direction=direction+80
my_id.speed=2
my_id=instance_create(x+lengthdir_x(22,direction)+lengthdir_x(26,direction+90),y+lengthdir_y(22,direction)+lengthdir_y(26,direction+90),big_new_bullet)
my_id.direction=direction+90
my_id.speed=2
my_id=instance_create(x+lengthdir_x(22,direction)+lengthdir_x(26,direction+90),y+lengthdir_y(22,direction)+lengthdir_y(26,direction+90),big_new_bullet)
my_id.direction=direction+100
my_id.speed=2
my_id=instance_create(x+lengthdir_x(22,direction)+lengthdir_x(26,direction+90),y+lengthdir_y(22,direction)+lengthdir_y(26,direction+90),big_new_bullet)
my_id.direction=direction+70
my_id.speed=2
my_id=instance_create(x+lengthdir_x(22,direction)+lengthdir_x(26,direction+90),y+lengthdir_y(22,direction)+lengthdir_y(26,direction+90),big_new_bullet)
my_id.direction=direction+110
my_id.speed=2
}
else reload-=1
// --- end code ---

// ===== EVENT: collision with p2_bullet (type=4, subtype=66) =====
// --- code action ---
if energie-other.energie>0 {energie-=other.energie with other instance_destroy() exit}
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(mask_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,c_white,image_alpha)
// --- end code ---
