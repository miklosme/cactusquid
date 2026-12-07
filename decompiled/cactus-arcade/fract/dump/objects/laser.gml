// object laser (index 8)
// sprite: sprite10
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-7 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_yscale=10
image_speed=0.5
// --- end code ---

// ===== EVENT: collision with gun (type=4, subtype=2) =====
// --- code action ---
if other.image_alpha<0.95 exit
menu.combotime=60 menu.combo+=1 bg_obj.exp2=1 with other {instance_destroy() dir=0 repeat 8 {my_id=instance_create(x,y,blip) my_id.direction=dir my_id.speed=3 dir+=45}}
// --- end code ---

// ===== EVENT: collision with segment (type=4, subtype=1) =====
// --- code action ---
if other.image_alpha<1 exit
with other
{
if split=3
{
if !instance_exists(gun)
{
if gravity>0 exit
if energie>0 energie-=0.75 else {menu.combotime=80 menu.combo+=4 menu.shake=4 bg_obj.exp1=1 dir=0 repeat (12) {my_id=instance_create(x,y,blip) my_id.direction=dir my_id.speed=3 dir+=30} direction=image_angle speed=2+random(2) gravity=0.05 gravity_direction=270}
}
}
if split=2
{
if global.split3=0
{
if gravity>0 exit
if energie>0 energie-=0.75 else {menu.combotime=180 menu.combo+=10 menu.shake=8 bg_obj.exp4=1 dir=0 repeat (16) {my_id=instance_create(x,y,blip) my_id.direction=dir my_id.speed=4 dir+=22.5} direction=image_angle speed=2+random(2) gravity=0.05 gravity_direction=270}
}
}
if split=1
{
if global.split2=0
{
if gravity>0 exit
if energie>0 energie-=0.75 else {menu.combotime=200 menu.combo+=20 menu.shake=12 bg_obj.exp3=1 dir=0 repeat (16) {my_id=instance_create(x,y,blip) my_id.direction=dir my_id.speed=4 dir+=22.5} direction=image_angle speed=2+random(2) gravity=0.05 gravity_direction=270}
}
}
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---
