// object homingshot (index 28)
// sprite: sprite13
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=0.1
image_yscale=0.1
start=0
friction=0.1
homing=40
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_xscale=0.1+speed*0.05
image_angle=direction
if start=0
{
if speed>0 exit else {friction=0 start=1}
}
if homing>0 {homing-=1 motion_add(point_direction(x,y,my_x,my_y),0.25)} else speed+=0.25
// --- end code ---

// ===== EVENT: collision with gun (type=4, subtype=2) =====
// --- code action ---
if other.image_alpha<1 exit
if other.energie>0 other.energie-=10 else {menu.combotime=60 menu.combo+=1 with other {bg_obj.exp2=1 instance_destroy() dir=0 repeat 8 {my_id=instance_create(x,y,blip) my_id.direction=dir my_id.speed=3 dir+=45}}}
instance_destroy() 
dir=0
repeat (8)
{
my_id=instance_create(x,y+random(5),blip)
my_id.direction=dir
my_id.speed=3
dir+=45
}
// --- end code ---

// ===== EVENT: collision with segment (type=4, subtype=1) =====
// --- code action ---
if other.image_alpha<1 exit
instance_destroy() 
dir=0
repeat (8)
{
my_id=instance_create(x,y+random(5),blip)
my_id.direction=dir
my_id.speed=3
dir+=45
}
with other
{
if split=3
{
if !instance_exists(gun)
{
if gravity>0 exit
if energie>10 energie-=10 else {menu.combotime=80 menu.combo+=4 menu.shake=4 bg_obj.exp1=1 dir=0 repeat (12) {my_id=instance_create(x,y,blip) my_id.direction=dir my_id.speed=3 dir+=30} direction=image_angle speed=2+random(2) gravity=0.05 gravity_direction=270}
}
}
if split=2
{
if global.split3=0
{
if gravity>0 exit
if energie>10 energie-=10 else {menu.combotime=180 menu.combo+=10 menu.shake=8 bg_obj.exp4=1 dir=0 repeat (16) {my_id=instance_create(x,y,blip) my_id.direction=dir my_id.speed=4 dir+=22.5} direction=image_angle speed=2+random(2) gravity=0.05 gravity_direction=270}
}
}
if split=1
{
if global.split2=0
{
if gravity>0 exit
if energie>10 energie-=10 else {menu.combotime=200 menu.combo+=20 menu.shake=12 bg_obj.exp3=1 dir=0 repeat (16) {my_id=instance_create(x,y,blip) my_id.direction=dir my_id.speed=4 dir+=22.5} direction=image_angle speed=2+random(2) gravity=0.05 gravity_direction=270}
}
}
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if homing=0 instance_destroy()
// --- end code ---
