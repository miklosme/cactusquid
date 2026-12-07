// object objProjectile (index 3)
// sprite: sprShot
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
life=100
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_index=4 {if round(random(1)) instance_create(x,y,objSmoke) direction+=-2+random(4)}
if image_index=5 {gravity=0.1 if speed>2 {if round(random(2)) instance_create(x,y,objSmoke)} if life>0 life-=1 else {explode(x,y) explode_walls() instance_destroy()}}
if image_index<4 {image_blend=make_color_hsv(30+random(20),random(255),255)}
if x<view_xview[0] or x>view_xview[0]+view_wview[0] or y<view_yview[0] or y>view_yview[0]+view_hview[0] instance_destroy()
// --- end code ---

// ===== EVENT: collision with objWall (type=4, subtype=1) =====
// --- code action ---
if other.solid=0 exit
if image_index<4
{
if other.energie>1+(energie*0.25) other.energie-=1+(energie*0.25) else {with other {explode(x+8,y+8) alarm[0]=3000 solid=0 image_index+=5}} 
}
if image_index=5
{
if place_free(x,y+1) life=0
move_bounce_solid(0)
speed=speed*0.6
}
if image_index=4
{
image_xscale=0.2
move_contact_solid(direction,speed)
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
// --- end code ---
