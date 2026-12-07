// object objEnemyGrunt (index 27)
// sprite: sprite26
// mask: sprite6
// parent: enemy
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
my_dir=0
my_gun=instance_create(x,y,shotgun)
reload=random(10)
direction=round(random(4))*90
dir=direction
dist=8
energie=1
active=0
alarm[0]=100+random(50)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
alarm[0]=100-random(25)
if round(random(1))
{
direction=90*floor(random(4))
speed=round(random(1))*2
if !place_free(x+lengthdir_x(8,direction),y+lengthdir_y(8,direction)) {speed=0 image_speed=0}
if hspeed>0 image_xscale=1 else image_xscale=-1
if speed>0 image_speed=0.2 else image_speed=0
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if x<4 hspeed=abs(hspeed)
if x>room_width-4 hspeed=-abs(hspeed)
if y<4 vspeed=abs(vspeed)
if y>room_height-4 vspeed=-abs(vspeed)
if hspeed>0 image_xscale=1 
if hspeed<0 image_xscale=-1
depth=-y*(1/16)
if !place_free(x+lengthdir_x(8,direction),y+lengthdir_y(8,direction)) {speed=0 image_speed=0}
if speed=0 image_index=0
if energie<=0
{
sound_play(die)
i=0
repeat (16) instance_create(x,y,blood)
repeat (5)
{
my_id=instance_create(x,y,limbs)
my_id.sprite_index=sprite29
my_id.image_index=i
my_id.direction=18+i*72
my_id.speed=3
i+=1
}
instance_destroy()
}
if !instance_exists(player) exit
if reload>0 reload-=1 else
{
if !instance_exists(player) {active=0 exit}
reload=10
if !collision_line(x,y,player.x,player.y,block,0,1) active=1 else {shoot=30 active=0}
}

if active=1 {
dist=8
dir=point_direction(x,y,player.x,player.y)
my_gun.x=x+lengthdir_x(8,dir)
my_gun.y=y+lengthdir_y(3,dir)
my_gun.image_angle=dir
if dir>90 and dir<270 my_gun.image_yscale=-1 else my_gun.image_yscale=1
if shoot>0 shoot-=1 else
{
sound_play(shoot3)
shoot=45
repeat (5) {
my_id=instance_create(my_gun.x+lengthdir_x(12,dir),my_gun.y+lengthdir_y(12,my_dir),ebullet)
my_id.direction=dir-4+random(8)
my_id.image_angle=my_id.direction
my_id.speed=7+random(2)
}
}
} else {
dist=8
dir=direction
my_gun.x=x+lengthdir_x(8,dir)
my_gun.y=y+lengthdir_y(3,dir)
my_gun.image_angle=dir
if dir>90 and dir<270 my_gun.image_yscale=-1 else my_gun.image_yscale=1
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
sound_play(step)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if dir>=0 and dir<180 draw_enemy_gun()
draw_outline(sprite_index,image_index,x,y)
if dir>=180 draw_enemy_gun()
// --- end code ---
