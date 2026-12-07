// object objVertDoor (index 13)
// sprite: sprVertDoor
// mask: -1
// parent: objDangerous
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
image_blend=c_red
if x<384 alarm[0]=20+x*0.5
if x>384 alarm[0]=20+(768-x)*0.5
on=1
while alarm[0]>180 {alarm[0]-=180 on=!on}
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
on=!on
alarm[0]=180
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if on=1 {
if image_index>0 image_index-=1
}
else {
if image_index<16 image_index+=1
}
// --- end code ---
