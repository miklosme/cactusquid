// object objCancerBeast (index 19)
// sprite: sprCancerBeast
// mask: msk16x16
// parent: objCancer
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(random(255),60+random(100),60+random(100))
image_xscale=1
image_yscale=1
if round(random(1)) {image_xscale=-1 hspeed=abs(hspeed)}
alarm[0]=30+random(100)
image_speed=0
my_energy=10
energie=30
energie2=30
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if round(random(10))=2 and hspeed=0 {hspeed=-0.5+round(random(1)) alarm[0]=30+random(60)} else {alarm[0]=100+random(30) hspeed=0 image_speed=0 image_index=0}
image_xscale=-1+round(random(1))*2
if hspeed<0 image_xscale=-1 
if hspeed>0 image_xscale=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if speed<2
{
if speed>0 {image_speed=abs(hspeed)*0.1 if place_free(x+hspeed*10,y+1) or (!place_free(x+hspeed,y)) {hspeed=0 image_speed=0 image_index=0}}
}
else
{
if place_free(x,y+1) {gravity=0.2 image_index=1 if hspeed>0 {if image_angle>-90 image_angle-=2} if hspeed<0 {if image_angle<90 image_angle+=2}}
}

if !instance_exists(objPlayer) exit
if round(objPlayer.y*0.25)*4=round(y*0.25)*4 
{
if speed<2 
{
if point_distance(x,y,objPlayer.x,objPlayer.y)<120
{
alarm[0]=-1
if objPlayer.x<x {image_xscale=-1 hspeed=-2} else {image_xscale=1 hspeed=2}
image_speed=0.25
}
}
}
// --- end code ---

// ===== EVENT: collision with objProjectile (type=4, subtype=3) =====
// --- code action ---
if energie2>other.energie energie2-=other.energie else 
{
explode(x,y+7)
my_id=instance_create(x,y,objDeadBeast)
my_id.image_xscale=image_xscale
my_id.image_blend=image_blend
instance_destroy()
}
with other 
{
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

// ===== EVENT: collision with objWall (type=4, subtype=1) =====
// --- code action ---
if other.image_index>4 or speed<1 exit
if gravity>0 or my_energy=0 {explode_walls() my_energy=0} else {with other {explode(x+8,y+8) solid=0 image_index+=5}}
if my_energy>0 my_energy-=1 else {explode(x,y+7) instance_destroy()}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_my_sprite()
/*draw_sprite_ext(sprNpcHeads,head,x,y-index,image_xscale,image_yscale,0,color,1)
draw_sprite_ext(sprNpcBodies,torso+index,x,y-index,image_xscale,image_yscale,0,color,1)
draw_sprite_ext(sprNpcLegs,legs+index,x,y-index,image_xscale,image_yscale,0,color,1)
// --- end code ---
