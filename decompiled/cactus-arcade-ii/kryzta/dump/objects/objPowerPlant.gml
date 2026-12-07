// object objPowerPlant (index 7)
// sprite: sprPowerPlant
// mask: sprPowerPlant
// parent: objEnemy
// solid=0 visible=1 depth=10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_angle=random(360)
amount=0
energie=30
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
sound_play(explode3)
instance_create(x,y,objRings)
dir=image_angle
repeat (8)
{
my_id=instance_create(x,y,objExplode)
my_id.direction=dir
my_id.speed=8
my_id.image_angle=dir
dir+=45
}
instance_create(x,y,objCore)
objGameplay.destroyed+=1
repeat (8)
{
my_id=instance_create(x+lengthdir_x(10,dir),y+lengthdir_y(10,dir),objMine)
dir+=45
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---

// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---


if amount<1 amount+=0.01 else 
{
global.x=x
global.y=y
global.my_id=id
alpha=draw_get_alpha()
draw_set_alpha(1)
draw_set_color(merge_color(c_white,background_color,0.8-random(0.1)))
with objTank
{
if point_distance(x,y,global.x,global.y)<220
{
target=global.my_id
dir=point_direction(x,y,target.x,target.y)
if speed>0
{
if beam>0 beam-=0.1
}
else
{
if beam<3 beam+=0.1
}
breload=2
draw_dotline(target.x,target.y,x,y,beam*2)
if reload>0 reload-=beam
}
}
with objStar
{
if point_distance(x,y,global.x,global.y)<220
{
target=global.my_id
dir=point_direction(x,y,target.x,target.y)
if beam<1.5 beam+=0.05
breload=2
reload-=beam
draw_dotline(target.x,target.y,x,y,beam*2)
image_angle+=beam*0.2
}
}
draw_set_alpha(alpha)
draw_set_color(c_white)
}
draw_cube(x-16*amount,y-16*amount,x+16*amount,y+16*amount,0.03*amount,image_angle)
draw_cylinder(x,y,12*amount,0.08*amount,0.03*amount)
// --- end code ---
