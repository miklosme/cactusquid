// object object4 (index 4)
// sprite: sprite10
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
x+=8
y+=8
if place_meeting(x,y-4,block) {image_angle=180 exit}
if place_meeting(x,y+6,block) {exit}
if place_meeting(x-6,y,block) {image_angle=-90 exit}
if place_meeting(x+6,y,block) {image_angle=90 exit}
// --- end code ---
