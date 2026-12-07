// object objChunk (index 3)
// sprite: sprChunk1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_index=random(8)
image_speed=0
image_xscale=2+random(1)
image_yscale=2+random(1)
gravity=0.2
rotspeed=-1+round(random(1))*2
rotspeed+=sign(rotspeed)*random(2)
image_angle=random(360)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle+=rotspeed*8
if y>view_yview[0]+320 instance_destroy()
// --- end code ---
