// object satellite (index 35)
// sprite: bomb_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
value=0
hit=0
reload=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if rocketeer.attack<2
{
if rocketeer.retract=0
{
x=rocketeer.x+lengthdir_x(rocketeer.length,rocketeer.angle*value)
y=rocketeer.y+lengthdir_y(rocketeer.length,rocketeer.angle*value)
}
}
else
{
if rocketeer.retract=1 
{
x=rocketeer.x+lengthdir_x(rocketeer.length,rocketeer.angle*value)
y=rocketeer.y+lengthdir_y(rocketeer.length,rocketeer.angle*value)
}
}
if reload>0 reload-=1
// --- end code ---

// ===== EVENT: collision with piece (type=4, subtype=126) =====
// --- code action ---
if rocketeer.shot>0 and hit=0
{
global.my_id=id
global.my_x=x
global.my_y=y
with other
{
if gravity>0 exit
repeat (3)
{
with piece
{
if point_distance(x,y,global.my_x,global.my_y)<=16
{
if image_xscale>1
{
shrink_piece()
}
else
{
instance_destroy()
if round(random(2)) instance_create(x,y,rblip) else instance_create(x,y,blood_splat)
}
}
}
}
}
}
// --- end code ---

// ===== EVENT: collision with enemy_shot (type=4, subtype=9) =====
// --- code action ---
if other.object_index=big_blood or other.object_index=growshot or other.object_index=dirshot or other.object_index=enemy_laser exit
if other.object_index=blood_missile
{
if  rocketeer.shot>0 or rocketeer.attack=2
{
with other
{
instance_destroy()
dir=random(360)
repeat (5)
{
my_id=instance_create(x,y,redsmoke)
my_id.direction=dir
my_id.speed=1
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/5
}
sound_play(hitsplode)
}
exit
}
}
if rocketeer.shot>0 or rocketeer.attack=2
{
with other {sound_play(softsound) instance_destroy() if room=room0 instance_create(x,y,blood_splat) else {repeat (4) instance_create(x-16+random(32),y-16+random(32),blip) instance_create(x,y,smoke)}}
}
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=8) =====
// --- code action ---
if hit=0 and rocketeer.shot>0
{
with other
{
if variable_local_exists("alpha")
{
if alpha<=0 alpha=1
}
}
player_create.exp1=1
hit=1
other.energie-=3
instance_create(x-12,y,blip)
instance_create(x+12,y,blip)
instance_create(x,y+12,blip)
instance_create(x,y+12,blip)
}
// --- end code ---

// ===== EVENT: keyboard V (type=5, subtype=86) =====
// --- code action ---
if rocketeer.attack=0 or rocketeer.attack=2 exit
if reload>0 or rocketeer.length<96 exit
reload=8
my_id=instance_create(x+lengthdir_x(20,rocketeer.angle*value),y+lengthdir_y(20,rocketeer.angle*value),skeletonbullet)
my_id.direction=rocketeer.angle*value
my_id.speed=16
my_id.image_index=round((rocketeer.angle*value)/22.5)
my_id.damage=0.5
my_id.image_xscale=4
player_create.sh1=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
