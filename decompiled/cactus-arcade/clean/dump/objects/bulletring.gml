// object bulletring (index 115)
// sprite: spin_spr
// mask: -1
// parent: new_enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if x<320 hspeed=0.5
if x>320 hspeed=-0.5
my_angle=0
dir=0
reload=0
out=0
energie=60
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if out=1 exit
instance_create(x,y,explosion)
instance_create(x,y,screen_shake)
sound_play(expl2_snd)
repeat (18)
{
my_id=instance_create(x-20+random(40),y-20+random(40),chunks)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
}
if round(random(1))=0 instance_create(x,y,lose_ring1) else instance_create(x,y,lose_ring2)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(120,200,150+random(75))
my_angle-=hspeed*0.5
if x>700 and hspeed>0 {out=1 instance_destroy()}
if x<-60 and hspeed<0 {out=1 instance_destroy()}
if reload=0
{
reload=3
my_id=instance_create(x+lengthdir_x(48,-my_angle*2+dir),y+lengthdir_y(48,-my_angle*2+dir),new_bullet)
my_id.speed=1.5
my_id.direction=-my_angle*2+dir
dir+=90
}
if reload>0 reload-=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,1,x,y,image_xscale,image_yscale,-my_angle*2,image_blend,image_alpha)
draw_sprite_ext(sprite_index,0,x,y,image_xscale,image_yscale,my_angle,image_blend,image_alpha)
// --- end code ---
