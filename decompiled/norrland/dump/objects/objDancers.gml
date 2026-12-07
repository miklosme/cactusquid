// object objDancers (index 18)
// sprite: sprDancing
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
image_xscale=12
image_yscale=8
image_blend=make_color_hsv(40,100,200)
times=16
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
room_goto(rmDrummer)
// --- end code ---

// ===== EVENT: keyrelease Z (type=10, subtype=90) =====
// --- code action ---
if (objDrummer.image_index>2 or objDrummer.image_index<0.5) and objDrummer.sprite_index=sprDrummer {
image_index+=1
if times>0 times-=1 else room_goto(rmDrummerAngry)
objDrummer.done=1
} else room_goto(rmDrummer)
alarm[0]=200
// --- end code ---
