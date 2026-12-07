// object necktail (index 99)
// sprite: tailextend_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
image_xscale=8
image_yscale=8
my_dir=0
reload=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(image_index)=15
{
if neckboss.energie>0
{
my_dir+=2.5
if reload>0 reload-=1 else
{
if my_dir<715
{
sound_play(latch)
reload=20
my_id=instance_create(x-3*8,y,small_blood)
my_id.direction=90+lengthdir_x(15,my_dir*3)
my_id.gravity_direction=270
my_id.gravity=0.1+lengthdir_x(0.05,my_dir*0.5)
my_id.speed=6
my_id=instance_create(x-8*8,y,small_blood)
my_id.direction=90-lengthdir_x(15,my_dir*2)
my_id.gravity_direction=270
my_id.gravity=0.1+lengthdir_x(0.025,my_dir*0.5)
my_id.speed=6
my_id=instance_create(x-13*8,y,small_blood)
my_id.direction=90+lengthdir_x(15,my_dir*2)
my_id.gravity_direction=270
my_id.gravity=0.1+lengthdir_x(0.025,my_dir*0.5)
my_id.speed=6
my_id=instance_create(x-19*8,y,small_blood)
my_id.direction=90-lengthdir_x(15,my_dir*3)
my_id.gravity_direction=270
my_id.gravity=0.1+lengthdir_x(0.05,my_dir*0.5)
my_id.speed=6
}
}
}
else
{
if round(random(2))=1
{
my_id=instance_create(x-3*8,y,smoke)
my_id.vspeed=-random(4)
my_id.hspeed=-6
}
if round(random(2))=1
{
my_id=instance_create(x-8*8,y,smoke)
my_id.vspeed=-random(4)
my_id.hspeed=-6
}
if round(random(2))=1
{
my_id=instance_create(x-13*8,y,smoke)
my_id.vspeed=-random(4)
my_id.hspeed=-6
}
if round(random(2))=1
{
my_id=instance_create(x-19*8,y,smoke)
my_id.vspeed=-random(4)
my_id.hspeed=-6
}
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
x=neckboss.x-15*8
y=neckboss.y+16*8
draw_sprite_snap()
if neckboss.tail=1 {if image_index<15 image_index+=0.2} else {if image_index>0 image_index-=0.2}
// --- end code ---
