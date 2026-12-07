// object objCancerApe (index 31)
// sprite: sprCancerApe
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
energie=100
energie2=20
reload=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
sprite_index=sprCancerApe
if round(random(10))=2 and hspeed=0 {hspeed=-0.5+round(random(1)) alarm[0]=30+random(60)} else {alarm[0]=100+random(30) hspeed=0 image_speed=0 image_index=0}
image_xscale=-1+round(random(1))*2
if hspeed<0 image_xscale=-1 
if hspeed>0 image_xscale=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if speed>0 {image_speed=abs(hspeed)*0.1 if place_free(x+hspeed*10,y+1) or (!place_free(x+hspeed,y)) {hspeed=0 image_speed=0 image_index=0}}


if !instance_exists(objPlayer) exit
if round(objPlayer.y*0.25)*4=round(y*0.25)*4 
{
if reload>0 reload-=1 else {
reload=30
if point_distance(x,y,objPlayer.x,objPlayer.y)<120
{
alarm[0]=100
if objPlayer.x<x {image_xscale=-1} else {image_xscale=1}
image_speed=0.2
sprite_index=sprCancerApeSpit
my_id=instance_create(x+image_xscale*8,y+5,objBanana)
my_id.hspeed=image_xscale*5
my_id.gravity=0.02
my_id.vspeed=-0.1
sound_play(glauncher)
}
}
}
// --- end code ---

// ===== EVENT: collision with objProjectile (type=4, subtype=3) =====
// --- code action ---
if energie2>other.energie energie2-=other.energie else 
{
explode(x,y+2)
explode(x-4,y+7)
explode(x+4,y+7)
repeat (5+round(random(20)))
{
my_id=instance_create(x,y+5,objCoin)
my_id.vspeed=-1-random(0.5)
my_id.direction+=-30+random(60)
my_id.value=my_id.value*4
}
repeat (5)
{
my_id=instance_create(x-4+random(8),y,objCancerSpider)
my_id.vspeed=-2-random(1)
my_id.direction+=-20+random(40)
}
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

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_my_sprite()
/*draw_sprite_ext(sprNpcHeads,head,x,y-index,image_xscale,image_yscale,0,color,1)
draw_sprite_ext(sprNpcBodies,torso+index,x,y-index,image_xscale,image_yscale,0,color,1)
draw_sprite_ext(sprNpcLegs,legs+index,x,y-index,image_xscale,image_yscale,0,color,1)
// --- end code ---
