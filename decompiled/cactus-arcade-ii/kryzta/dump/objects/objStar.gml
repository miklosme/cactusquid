// object objStar (index 8)
// sprite: sprBullet
// mask: -1
// parent: objEnemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_angle=random(360)
dist=0
beam=0
breload=0
fraction=0
image_xscale=4
image_yscale=4
energie=1
length=0
reload=0
size=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
dir=image_angle
repeat (8)
{
my_id=instance_create(x,y,objExplode)
my_id.direction=dir
my_id.speed=4
my_id.image_angle=dir
dir+=45
}
sound_play(explode2)
instance_create(x,y,objSledge)
objGameplay.destroyed+=1
repeat (6)
{
my_id=instance_create(x+lengthdir_x(10,dir),y+lengthdir_y(10,dir),objMine)
dir+=60
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if breload>0 breload-=1 else {beam=0}
if fraction<1 fraction+=0.05 else fraction=0
if length>=80
{
if reload>0 reload-=1 else
{
reload=30
my_id=instance_create(x,y,objMissile)
my_id.speed=1
my_id.parent=id
my_id.direction=random(360)
sound_play(launch)
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_angle+=0.5
alpha=draw_get_alpha()
draw_set_alpha(0.8-(length*0.005)-random(0.2))
if point_distance(x,y,objPlayer.x,objPlayer.y)<160
{
if length<80 length+=10
}
else
{
if length>0 length-=1
}
draw_star(x,y,image_angle,length,0.03)
draw_set_alpha(alpha)
draw_cylinder(x,y,8*size,0.03*size,0)
if size<1 size+=0.01
// --- end code ---
