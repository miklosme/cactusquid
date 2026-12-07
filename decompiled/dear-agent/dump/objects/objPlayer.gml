// object objPlayer (index 4)
// sprite: sprPlayer
// mask: sprPlayerMask
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
move_contact_solid(270,32)
xscale=1
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
sound_stop(sndLaser)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if speed>8 speed=8
if place_free(x,y+1) {
gravity=0.15
sprite_index=sprPlayerJump
image_index+=1
} else {
gravity=0
sprite_index=sprPlayer
}
if !place_free(x,y) or place_meeting(x,y+1,objFluid) {
sound_play(choose(sndExplode1,sndExplode4,sndExplode3,sndExplode2))
repeat (12) {
my_id=instance_create(x-1+random(2),y-1+random(2),objBreak)
my_id.image_blend=c_red
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(1)
}
instance_destroy()
}
// --- end code ---

// ===== EVENT: collision with objEnemy (type=4, subtype=21) =====
// --- code action ---
repeat (12) {
my_id=instance_create(x-1+random(2),y-1+random(2),objBreak)
my_id.image_blend=c_red
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(1)
}
sound_play(choose(sndExplode1,sndExplode4,sndExplode3,sndExplode2))
instance_destroy()
// --- end code ---

// ===== EVENT: collision with objBatteryPickup (type=4, subtype=20) =====
// --- code action ---
global.battery+=20
if global.battery>100 global.battery=100
with other instance_destroy()
sound_play(sndPickup)
// --- end code ---

// ===== EVENT: collision with objDoor (type=4, subtype=16) =====
// --- code action ---
if instance_exists(objBurnable) exit
if x>other.x and x<other.x+4 {
repeat (12) {
my_id=instance_create(x-1+random(2),y-1+random(2),objBreak)
my_id.image_blend=c_white
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(1)
}
sound_play(sndTeleport)
instance_destroy()
other.image_index=1
global.win=1
}
// --- end code ---

// ===== EVENT: collision with objFire (type=4, subtype=15) =====
// --- code action ---
repeat (12) {
my_id=instance_create(x-1+random(2),y-1+random(2),objBreak)
my_id.image_blend=c_red
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(1)
}
sound_play(choose(sndExplode1,sndExplode4,sndExplode3,sndExplode2))
instance_destroy()
// --- end code ---

// ===== EVENT: collision with objBombPickup (type=4, subtype=13) =====
// --- code action ---
global.bombs+=1
with other instance_destroy()
sound_play(sndPickup)
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=1) =====
// --- code action ---
if vspeed>0 {
sound_play(sndLand)
}
move_contact_solid(direction,speed)
vspeed=0
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if global.battery<=0 {sound_stop(sndLaser) exit}
global.battery-=0.25
my_id=instance_create(x,y,objLaser)
my_id.add=xscale*4
with my_id {
i=0
while place_free(x,y) and !place_meeting(x,y,objBurnable) and i<100 {
x+=add
i+=1
}
global.my_id=id
with objBlock {
if place_meeting(x,y,global.my_id) {
if energie>0 energie-=1 else {
sound_play(choose(sndExplode1,sndExplode4,sndExplode3,sndExplode2))
repeat (12) {
my_id=instance_create(x+random(8),y+random(8),objBreak)
my_id.image_blend=image_blend
my_id.direction=point_direction(x+4,y+4,my_id.x,my_id.y)
my_id.speed=random(1)
}
instance_destroy()
}
}
}

with objBurnable {
if place_meeting(x,y,global.my_id) {
if energie>0 energie-=1 else {
sound_play(choose(sndExplode1,sndExplode4,sndExplode3,sndExplode2))
repeat (12) {
my_id=instance_create(x-3+random(6),y-3+random(6),objBreak)
my_id.image_blend=c_black
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(0.5)
}
instance_destroy()
}
}
}



}
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if place_free(x+1,y) {
x+=1
if !place_free(x,y+1) image_index+=0.2
xscale=1
}
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if place_free(x-1,y) {
x-=1
if !place_free(x,y+1) image_index+=0.2
xscale=-1
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if sprite_index=sprPlayer and keyboard_check(ord('Z')) sprite_index=sprPlayerShoot
draw_sprite_ext(sprite_index,image_index,x,y,xscale,image_yscale,0,c_white,1)
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if global.battery>0 sound_loop(sndLaser)
// --- end code ---

// ===== EVENT: keypress X (type=9, subtype=88) =====
// --- code action ---
if global.bombs<=0 exit
global.bombs-=1
my_id=instance_create(x,y-2,objBomb)
my_id.direction=90-xscale*55
my_id.speed=3
sound_play(sndThrow)
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if !place_free(x,y+1) {sound_play(sndJump) vspeed=-2.5}
// --- end code ---

// ===== EVENT: keyrelease Z (type=10, subtype=90) =====
// --- code action ---
sound_stop(sndLaser)
// --- end code ---
