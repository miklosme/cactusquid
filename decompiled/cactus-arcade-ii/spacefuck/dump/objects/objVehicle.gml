// object objVehicle (index 0)
// sprite: sprShip
// mask: sprSpiderMask
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=16
image_yscale=16
image_speed=0
background_color=c_white
active=0
if room=game1 or room=asteroids
{
//view_object[0]=object_index
hspeed=20
friction=1
x=-80
if room=asteroids mask_index=sprite_index
}
else sprite_index=sprSpiderWalk
dead=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if place_free(x,y+1) and sprite_index=sprSpiderWalk gravity=2 else {gravity=0 if dead=0 vspeed=0}
if vspeed>32 vspeed=32
if friction>0 and speed=0 {friction=0 active=1}
if dead>0
{
dead-=1
my_id=instance_create(x-64+random(128),y+16,objSmoke)
my_id.vspeed=-random(4)
if dead=2 room_restart()
}
// --- end code ---

// ===== EVENT: collision with objAsteroid (type=4, subtype=25) =====
// --- code action ---
if dead=0
{
active=0
dead=80
vspeed=4
sound_play(blow2)
}
// --- end code ---

// ===== EVENT: collision with objHouse (type=4, subtype=6) =====
// --- code action ---
if other.solid=1
{
move_contact_solid(direction,speed*2)
vspeed=0
}
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=2) =====
// --- code action ---
move_contact_solid(direction,speed*2)
vspeed=0
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if sprite_index=sprShip and active=1
{
if place_free(x,y+16) y+=16
}
if room=asteroids {if y>room_height y=room_height}
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if active=0 exit
if place_free(x+abs(image_xscale),y) x+=abs(image_xscale)
image_index+=1
image_xscale=abs(image_xscale)
if x>room_width x=room_width
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if sprite_index=sprShip and active=1
{
if place_free(x,y-16) y-=16
}
if room=asteroids {if y<0 y=0}
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if active=0 exit
if place_free(x-abs(image_xscale),y) x-=abs(image_xscale)
image_index+=1
if room=asteroids nothing=1 else image_xscale=-abs(image_xscale)
if x<0 x=0
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=sprSpiderTrans1 {sprite_index=sprShipTrans2 exit}
if sprite_index=sprSpiderTrans2 {sprite_index=sprSpiderWalk  image_speed=0 exit}
if sprite_index=sprShipTrans1 {sprite_index=sprSpiderTrans2 exit}
if sprite_index=sprShipTrans2 {sprite_index=sprShip  image_speed=0 exit}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y<-40 and room=after
{
room_persistent=0
room_goto_next()
}
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if active=0 exit
my_id=instance_create(x+image_xscale*3,y+32,objShot)
my_id.hspeed=image_xscale*2
my_id.image_xscale=image_xscale
sound_play(shoot)
// --- end code ---

// ===== EVENT: keypress X (type=9, subtype=88) =====
// --- code action ---
if active=0 or room=asteroids exit
active=0
instance_create(x,y-16,objSpaceMan)
solid=1
// --- end code ---

// ===== EVENT: keypress C (type=9, subtype=67) =====
// --- code action ---
if active=0 or room=asteroids exit
if sprite_index=sprSpiderWalk
{
sprite_index=sprSpiderTrans1
image_index=0
image_speed=1
}
if sprite_index=sprShip
{
sprite_index=sprShipTrans1
image_index=0
image_speed=1
}
// --- end code ---
