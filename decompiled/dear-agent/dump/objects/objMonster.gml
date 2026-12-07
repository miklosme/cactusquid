// object objMonster (index 14)
// sprite: sprMonster
// mask: sprGiantMask
// parent: objEnemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
alarm[0]=10+random(100)
move_contact_solid(270,32)
energie=20
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
alarm[0]=10+random(100)
if sprite_index=sprMonsterFire exit
if speed=0 {
hspeed=-1+round(random(1))*2
} else speed=0
if place_free(x,y+1) hspeed=0
image_speed=abs(hspeed)*0.2
if image_speed=0 image_index=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !place_free(x+hspeed,y) {
hspeed=-hspeed
}
if place_free(x,y+1) {
gravity=0.15
sprite_index=sprMonsterFall
image_speed=0
image_index+=1
hspeed=0
} else {
if sprite_index=sprMonsterFire {
if image_index>1 and image_index<10 {
my_id=instance_create(x+6*image_xscale,y-3,objFire)
my_id.speed=2-random(0.1)
my_id.direction=90-image_xscale*90-20+random(40)
my_id.friction=0.1-random(0.05)
gravity=0
}
exit
}
gravity=0
sprite_index=sprMonster
}
if !place_free(x,y) {
sound_play(choose(sndExplode1,sndExplode4,sndExplode3,sndExplode2))
repeat (16) {
my_id=instance_create(x-2+random(4),y-2+random(4),objBreak)
my_id.image_blend=c_red
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(1.5)
}
instance_destroy()
}
if abs(hspeed)>0 image_xscale=sign(hspeed)
if !instance_exists(objPlayer) exit
if vspeed=0 and sprite_index=sprMonster {
if objPlayer.y>y-4 and objPlayer.y<y+8 {
if objPlayer.x>x-48 and objPlayer.x<x+48 {
if sign(objPlayer.x-objMonster.x)=image_xscale {
speed=0
if sprite_index=sprMonster image_index=0
sprite_index=sprMonsterFire
sound_play(sndFireBreath)
image_speed=0.2
}
}
}
}
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=1) =====
// --- code action ---
if vspeed>0 {
sound_play(sndLand)
}
move_contact_solid(direction,speed*2)
vspeed=0
image_index=0
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=sprMonsterFire {image_speed=0 sprite_index=sprMonster}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
