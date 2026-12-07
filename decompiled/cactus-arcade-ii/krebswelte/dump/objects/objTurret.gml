// object objTurret (index 12)
// sprite: sprTurret
// mask: -1
// parent: parEnemy
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
reload=10
energie=10
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(objPlayer) exit
if round(objPlayer.y*0.5)*2=round(y*0.5)*2 
{
if reload>0 reload-=1 else {reload=10
if objPlayer.x<x image_xscale=-1 else image_xscale=1
if point_distance(x,y,objPlayer.x,objPlayer.y)<280
{
my_id=instance_create(x+image_xscale*12,y+9,objEnemyProjectile)
my_id.hspeed=image_xscale*5
my_id.direction+=-3+random(6) 
sound_play(shoot1)
}
}
}
// --- end code ---

// ===== EVENT: collision with parEnemy (type=4, subtype=17) =====
// --- code action ---
with other instance_destroy()
// --- end code ---

// ===== EVENT: collision with objProjectile (type=4, subtype=3) =====
// --- code action ---
if other.energie*(other.image_index+1)>energie 
{
explode(x,y+12) 
repeat (1+round(random(5)))
{
my_id=instance_create(x,y+5,objCoin)
my_id.vspeed=-1-random(0.5)
my_id.direction+=-30+random(60)
}
instance_destroy()
} else energie-=other.energie*(other.image_index+1)
with other {
if image_index>=4
{
explode(x,y) 
explode_walls()
instance_destroy()
}
if image_index=2
{
instance_destroy()
instance_create(x,y,objExplosion)
}
if image_index<2 or image_index=3
{
instance_destroy()
instance_create(x,y,objSmoke)
}
}
// --- end code ---
