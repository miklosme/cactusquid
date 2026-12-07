// object drone (index 116)
// sprite: drone_fire
// mask: drone_spr
// parent: new_enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
vspeed=2.25
image_speed=0.25
out=0
energie=0.5
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if out=1 exit
instance_create(x,y,smallest_explosion)
dir=0
sound_play(expl1_snd)
repeat(16)
{
my_id=instance_create(x,y,new_bullet)
my_id.direction=dir
my_id.speed=1
dir+=360/16
}

repeat(6)
{
my_id=instance_create(x-4+random(8),y-4+random(8),chunks)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=4
dir+=360/4
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(120,200,150+random(75))
if y>500 {out=1 instance_destroy()}
// --- end code ---

// ===== EVENT: collision with outlet (type=4, subtype=112) =====
// --- code action ---
instance_destroy()
instance_create(x,y,smallest_explosion)
if other.energie-5>0 other.energie-=5 
else 
{
with other instance_destroy() 
instance_create(other.x,other.y,explosion)
sound_play(expl2_snd)
repeat (32)
{
my_id=instance_create(other.x-20+random(40),other.y-20+random(40),chunks)
my_id.direction=point_direction(other.x,other.y,my_id.x,my_id.y)
}
instance_create(x,y,screen_shake)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(mask_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,c_white,image_alpha)
// --- end code ---

// ===== EVENT: keypress shift (type=9, subtype=16) =====
// --- code action ---
instance_destroy()
// --- end code ---
