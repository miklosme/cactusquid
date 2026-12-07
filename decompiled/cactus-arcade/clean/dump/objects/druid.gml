// object druid (index 113)
// sprite: druid_fire
// mask: druid_spr
// parent: new_enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_x=x
vspeed=0.5
my_dir=0
reload1=0
reload2=100
shots=0
image_speed=0.25
length=20
out=0
if x>320 my_dir=180 else my_dir=0
energie=2
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if out=1 exit
instance_create(x,y,smaller_explosion)
sound_play(expl1_snd)
repeat (8)
{
my_id=instance_create(x-8+random(16),y-8+random(16),chunks)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(120,200,150+random(75))
x=my_x+lengthdir_x(length,my_dir)
my_dir+=2
if y>500 {out=1 instance_destroy()}
if reload2=0
{
if shots<18
{
if reload1=0 
{
shots+=1
reload1=10
my_id=instance_create(x+lengthdir_x(20,image_angle-90)+lengthdir_x(4,image_angle),y+lengthdir_y(20,image_angle-90)+lengthdir_y(4,image_angle),new_bullet)
my_id.speed=3
my_id.direction=image_angle-90
my_id=instance_create(x+lengthdir_x(20,image_angle-90)+lengthdir_x(4,image_angle+180),y+lengthdir_y(20,image_angle-90)+lengthdir_y(4,image_angle+180),new_bullet)
my_id.speed=3
my_id.direction=image_angle-90
}
else reload1-=1
}
else {shots=0 reload2=100}
}
else
{
if reload2>0 reload2-=1
}
// --- end code ---

// ===== EVENT: collision with p2_bullet (type=4, subtype=66) =====
// --- code action ---
if energie-other.energie>0 {energie-=other.energie with other instance_destroy() exit}
instance_create(x,y,smaller_explosion)
sound_play(expl1_snd)
repeat (8)
{
my_id=instance_create(x-20+random(40),y-20+random(40),chunks)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
}
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(mask_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,c_white,image_alpha)
// --- end code ---
