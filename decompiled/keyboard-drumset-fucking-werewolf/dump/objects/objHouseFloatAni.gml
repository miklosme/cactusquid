// object objHouseFloatAni (index 79)
// sprite: sprHouseAni
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=random(300)
image_xscale=2
image_yscale=2
depth=100+random(10)
vspeed=-1-random(2)
image_speed=0
on=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
on=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if on=1 {
if image_index<11 image_index+=0.25
}

if y<-sprite_width*image_xscale*0.75 instance_destroy()
// --- end code ---
