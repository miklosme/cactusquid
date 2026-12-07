// object intro_eye (index 19)
// sprite: sprite2
// mask: -1
// parent: -100
// solid=0 visible=0 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2
image_index=random(8)
image_blend=c_fuchsia
image_alpha=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if visible=0 exit
if image_alpha<1 image_alpha+=0.01
if speed>2 speed=2
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---

// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if visible=0 or speed>0 exit
if x<320 hspeed=-random(2) else hspeed=random(2)
gravity_direction=90
gravity=0.1
// --- end code ---
