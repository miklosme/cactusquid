// object objPerson (index 4)
// sprite: sprPerson
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
hspeed=(-1+round(random(2)))*2
image_speed=abs(hspeed)*0.125
alarm[0]=60
if round(random(1)) instance_destroy()
wait=10
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
hspeed=(-1+round(random(2)))*2
image_speed=abs(hspeed)*0.125
if hspeed>0 alarm[0]=60 else alarm[0]=180
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if wait>0 wait-=1
if !place_free(x+hspeed,y) hspeed=-hspeed
if mouse_x>x and mouse_x<x+16 and mouse_y>y and mouse_y<y+16 image_blend=c_white else image_blend=global.color
// --- end code ---

// ===== EVENT: mouse global_left_released (type=6, subtype=56) =====
// --- code action ---
if wait>0 exit
if image_blend=c_white room=rmBadIdea
// --- end code ---
