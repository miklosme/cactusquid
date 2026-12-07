// object objGiant (index 11)
// sprite: sprGiant
// mask: sprGiantMask
// parent: objEnemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
alarm[0]=10+random(100)
move_contact_solid(270,32)
energie=10
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if speed=0 {
hspeed=-1+round(random(1))*2
} else speed=0
if place_free(x,y+1) hspeed=0
image_speed=abs(hspeed)*0.2
if image_speed=0 image_index=0
alarm[0]=10+random(100)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !place_free(x+hspeed,y) hspeed=-hspeed
if place_free(x,y+1) {
gravity=0.15
sprite_index=sprGiantFall
image_speed=0
image_index+=1
hspeed=0
} else {
gravity=0
sprite_index=sprGiant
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

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
