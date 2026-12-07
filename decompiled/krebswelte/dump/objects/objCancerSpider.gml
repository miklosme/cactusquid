// object objCancerSpider (index 21)
// sprite: sprCancerSpiderStill
// mask: sprSpiderMask
// parent: objCancer
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
my_hspeed=0
alarm[0]=100
image_blend=global.enemycolor
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if gravity>0 {alarm[0]=30 exit}
if round(random(2))=1 and my_hspeed=0 {my_hspeed=-1+round(random(1))*2 alarm[0]=100+random(200)} else {alarm[0]=100+random(30) my_hspeed=0 image_speed=0 image_index=0}
image_xscale=-1+round(random(1))*2
if my_hspeed<0 image_xscale=-1 
if my_hspeed>0 image_xscale=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if place_free(x,y+1) {if !place_free(x,y+2) move_contact_solid(270,2) else gravity=0.1} else gravity=0 
if abs(vspeed+gravity)>0 
{
my_hspeed=0
image_index=0 sprite_index=sprCancerSpiderStill
if vspeed>1 image_index=2 
if vspeed<-1 image_index=1
my_hspeed=0
}
if !place_free(x+my_hspeed,y) 
{
if place_free(x+my_hspeed,y-abs(my_hspeed)) {y-=abs(my_hspeed) x+=my_hspeed} else my_hspeed=0
}
x+=my_hspeed
image_index+=abs(my_hspeed)*0.2
// --- end code ---

// ===== EVENT: collision with objProjectile (type=4, subtype=3) =====
// --- code action ---
/*explode(x,y+4)
repeat (1+round(random(5)))
{
my_id=instance_create(x+8,y+8,objCoin)
my_id.vspeed=-1-random(0.5)
my_id.direction=random(360)
}
instance_destroy()
// --- end code ---

// ===== EVENT: collision with objWall (type=4, subtype=1) =====
// --- code action ---
if other.solid=0 exit
if abs(hspeed)>0 and place_free(x,y+vspeed) move_bounce_solid(0) else {move_contact_solid(direction,speed)
vspeed=0
hspeed=0
image_index=0
}
// --- end code ---
