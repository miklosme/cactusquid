// object small_plane3 (index 103)
// sprite: smallplane3
// mask: -1
// parent: new_enemy
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
vspeed=1
my_index=0
y-=100
if x<320 change_dir=1 else change_dir=-1
energie=8
reload=20
out=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if out=1 exit
instance_create(x,y,smaller_explosion) 
sound_play(expl1_snd)
repeat (16)
{
my_id=instance_create(x-20+random(40),y-20+random(40),chunks)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle=direction+90
if my_index<3.9 my_index+=0.2 else my_index=0
image_blend=make_color_hsv(120,200,150+random(75))
if y>340 {if direction=90 exit else direction+=change_dir}
if y<-50 {if direction=90 {out=1 instance_destroy()}}
if reload=45 or reload=15
{
my_id=instance_create(x+lengthdir_x(28,direction)+lengthdir_x(18,direction-90),y+lengthdir_y(28,direction)+lengthdir_y(18,direction-90),new_bullet)
my_id.direction=direction
my_id.speed=3.2
my_id=instance_create(x+lengthdir_x(28,direction)+lengthdir_x(18,direction+90),y+lengthdir_y(28,direction)+lengthdir_y(18,direction+90),new_bullet)
my_id.direction=direction
my_id.speed=3.2
}

if reload=30
{
my_id=instance_create(x+lengthdir_x(28,direction)+lengthdir_x(25,direction-90),y+lengthdir_y(28,direction)+lengthdir_y(25,direction-90),new_bullet)
my_id.direction=direction-5
my_id.speed=3
my_id=instance_create(x+lengthdir_x(28,direction)+lengthdir_x(25,direction+90),y+lengthdir_y(28,direction)+lengthdir_y(25,direction+90),new_bullet)
my_id.direction=direction+5
my_id.speed=3
}
if reload=0 
{
reload=60
my_id=instance_create(x+lengthdir_x(36,direction),y+lengthdir_y(36,direction),new_bullet)
my_id.direction=direction
my_id.speed=4
my_id=instance_create(x+lengthdir_x(36,direction),y+lengthdir_y(36,direction),new_bullet)
my_id.direction=direction-5
my_id.speed=3.5
my_id=instance_create(x+lengthdir_x(36,direction),y+lengthdir_y(36,direction),new_bullet)
my_id.direction=direction+5
my_id.speed=3.5
my_id=instance_create(x+lengthdir_x(36,direction)+lengthdir_x(9,direction-90),y+lengthdir_y(36,direction)+lengthdir_y(9,direction-90),new_bullet)
my_id.direction=direction-10
my_id.speed=3.3
my_id=instance_create(x+lengthdir_x(36,direction)+lengthdir_x(9,direction+90),y+lengthdir_y(36,direction)+lengthdir_y(9,direction+90),new_bullet)
my_id.direction=direction+10
my_id.speed=3.3
my_id=instance_create(x+lengthdir_x(28,direction)+lengthdir_x(25,direction-90),y+lengthdir_y(28,direction)+lengthdir_y(25,direction-90),new_bullet)
my_id.direction=direction-5
my_id.speed=3
my_id=instance_create(x+lengthdir_x(28,direction)+lengthdir_x(25,direction+90),y+lengthdir_y(28,direction)+lengthdir_y(25,direction+90),new_bullet)
my_id.direction=direction+5
my_id.speed=3
}
else reload-=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
draw_sprite_ext(plane_flame,my_index,x,y,image_xscale,image_yscale,image_angle,c_white,image_alpha)
// --- end code ---
