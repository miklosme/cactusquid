// object gun (index 2)
// sprite: gun_spr
// mask: -1
// parent: -100
// solid=0 visible=0 depth=8 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
reload=60
energie=0
image_index=1
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(master) {instance_destroy() exit}
x=master.x+lengthdir_x(length,master.image_angle)
y=master.y+lengthdir_y(length,master.image_angle)
image_angle=master.image_angle+dir*master.factor
if instance_exists(player) {if image_alpha<1 image_alpha+=0.05 if image_alpha>0 and image_alpha-0.05<0 bg_obj.app=1} else {if image_alpha>0 image_alpha-=0.05 else instance_destroy()}
if image_alpha<1 exit
if reload=0
{
bg_obj.enshoot2=1
reload=128
my_id=instance_create(x+lengthdir_x(16,image_angle),y+lengthdir_y(16,image_angle),bullet)
my_id.speed=2
my_id.direction=image_angle
}
else reload-=1
// --- end code ---
