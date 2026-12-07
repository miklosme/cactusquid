// object objParticle (index 5)
// sprite: sprPickup
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.1+random(0.1)
image_angle=random(360)
image_index=random(10)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_xscale>0 image_xscale-=0.02 else instance_destroy()
image_yscale=image_xscale
// --- end code ---
