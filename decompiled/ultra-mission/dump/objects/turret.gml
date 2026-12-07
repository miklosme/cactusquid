// object turret (index 16)
// sprite: sprite16
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_dir=0
reload=0
active=0
energie=10
shoot=30
depth=-y*(1/16)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1 else
{
if !instance_exists(player) {active=0 exit}
reload=10
if !collision_line(x,y,player.x,player.y,block,0,1) active=1 else {shoot=30 active=0}
}
if energie<=0
{
sound_play(explsnd)
instance_create(x+8,y+8,explosion)
repeat (16) instance_create(x,y,spark)
objSurfacer.distance=30
global.hitx=x
global.hity=y
instance_destroy()
if collector.shake<5 collector.shake=5
}
if active=1
{
if shoot>0 shoot-=1 else
{
sound_play(shoot1)
shoot=4
my_id=instance_create(x+8+lengthdir_x(6,my_dir),y+4+lengthdir_y(3,my_dir),ebullet)
my_id.direction=my_dir-3+random(6)
my_id.image_angle=my_id.direction
my_id.speed=8
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if active=0
{
if my_dir<360 my_dir+=1 else my_dir=0
}
else
{
if instance_exists(player) dir = point_direction(x,y,player.x,player.y) else {my_dir=dir active=0}

if my_dir-dir > 180 then dir = 360 + dir
if dir-my_dir > 180 then dir = dir - 360

if my_dir > dir then my_dir -=5
if my_dir < dir my_dir +=5
}
if my_dir<0 my_dir+=360 if my_dir>360 my_dir-=360
if my_dir>=0 and my_dir<180 draw_sprite(sprite17,0,x+8+lengthdir_x(6,my_dir),y+4+lengthdir_y(3,my_dir))
draw_outline(sprite_index,image_index,x,y)
if my_dir>=180 draw_outline(sprite17,0,x+8+lengthdir_x(6,my_dir),y+4+lengthdir_y(3,my_dir))
// --- end code ---
