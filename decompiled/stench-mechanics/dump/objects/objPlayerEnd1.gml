// object objPlayerEnd1 (index 52)
// sprite: sprPlayer
// mask: -1
// parent: objPlayerEnd
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
reload=45
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
fade_out()
sleep(100)
room=ending
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(objCaptain)
{
if x<objCaptain.x+160 {x+=4 image_xscale=1 image_index+=1} else image_index=0
}
if !instance_exists(objMessage) and visible=1
{
if reload>0 reload-=1
image_xscale=-1
if reload>0 exit
reload=2
my_id=instance_create(x+image_xscale*20,y-armed*8,objCutsceneBullet)
my_id.direction=90-image_xscale*90-5+random(10)
my_id.speed=24
}
// --- end code ---

// ===== EVENT: collision with objCutsceneBullet (type=4, subtype=51) =====
// --- code action ---
if visible=0 exit
repeat (16)
{
my_id=instance_create(x-12+random(24),y-12+random(24),objBloodSmoke)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=0.5+random(2)
}
repeat (16)
{
my_id=instance_create(x-12+random(24),y-24+random(24),objBloodDrop)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=4+random(4)
my_id.vspeed=-abs(my_id.vspeed)
}
visible=0
alarm[0]=100
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if naked=1 sprite_index=sprPlayerNaked
if naked=1 and armed=1 sprite_index=sprPlayerNakedGun
draw_sprite_snap()
// --- end code ---
