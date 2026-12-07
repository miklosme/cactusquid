// object bgthing (index 18)
// sprite: sprite18
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_index=round(random(1))
depth=3-image_index
hspeed=-2+image_index*4
hspeed=hspeed*0.2+random(hspeed)
image_xscale=2
image_yscale=2
image_speed=0
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if x<0 x=room_width
if x>room_width x=0
y=random(480)
// --- end code ---
