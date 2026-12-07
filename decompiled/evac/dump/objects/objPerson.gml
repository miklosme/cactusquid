// object objPerson (index 9)
// sprite: sprPlayer
// mask: sprPlayerMask
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
hspeed=-2+round(random(2))*2
image_speed=abs(hspeed)*0.1
alarm[0]=100+random(100)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
alarm[0]=100+random(100)
if gravity>0 or sprite_index=sprDeadPerson exit
if round(random(1)) {
hspeed=-2+round(random(2))*2
} 
image_speed=abs(hspeed)*0.1
image_index=0
if abs(hspeed)>0 image_xscale=sign(hspeed)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if place_free(x,y+1) {sprite_index=sprPlayer gravity=0.5 image_index=1 hspeed=0 if speed>8 speed=8 exit}
if sprite_index=sprDeadPerson exit
if place_free(x+hspeed*8,y+1) {hspeed=-hspeed image_xscale=sign(hspeed)}
if !place_free(x+hspeed,y) {hspeed=-hspeed image_xscale=sign(hspeed)}
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=1) =====
// --- code action ---
move_contact_solid(direction,speed*2)
vspeed=0
sprite_index=sprDeadPerson
// --- end code ---
