// object objSpeedStripe (index 90)
// sprite: sprParticle
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=1+random(1)
image_yscale=image_xscale*8
vspeed=-image_yscale*4
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=merge_color(c_white,c_aqua,random(0.1))
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y<-64 instance_destroy()
// --- end code ---
