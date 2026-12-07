// object rocket_ship (index 110)
// sprite: rocketship_fire
// mask: rocketship_spr
// parent: new_enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
speed=3
if x<320 my_dir=190 else my_dir=-10
gravity=0.015
gravity_direction=90
fired=0
direction=point_direction(x,y,320,480)
image_speed=0.2
out=0
energie=2
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if out=1 exit
instance_create(x,y,smaller_explosion)
sound_play(expl1_snd)
repeat (24)
{
my_id=instance_create(x-20+random(40),y-20+random(40),chunks)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(120,200,150+random(75))
if y<0 {if direction=90 {out=1 instance_destroy()}}
if vspeed<1.75
{
if fired=0
{
fired=1
my_id=instance_create(x+lengthdir_x(20,image_angle)+lengthdir_x(28,image_angle-90),y+lengthdir_y(20,image_angle)+lengthdir_y(28,image_angle-90),rocket)
my_id.direction=direction
my_id=instance_create(x+lengthdir_x(20,image_angle)+lengthdir_x(28,image_angle+90),y+lengthdir_y(20,image_angle)+lengthdir_y(28,image_angle+90),rocket)
my_id.direction=direction
}
gravity_direction=my_dir
}
image_angle=direction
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
