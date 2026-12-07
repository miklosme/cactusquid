// object fragment (index 11)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
gravity=0.075
gravity_direction=270
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(2))=1 instance_create(x-5+random(10),y-5+random(10),miniexplosion)
if y>200 or round(random(300))=1 instance_destroy()
// --- end code ---
