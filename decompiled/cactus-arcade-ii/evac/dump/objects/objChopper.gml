// object objChopper (index 10)
// sprite: sprChopper
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_speed=speed*0.25
if speed>4 speed=4
// --- end code ---

// ===== EVENT: collision with objPlayer (type=4, subtype=0) =====
// --- code action ---
with other instance_destroy()
gravity_direction=90
gravity=0.05
// --- end code ---
