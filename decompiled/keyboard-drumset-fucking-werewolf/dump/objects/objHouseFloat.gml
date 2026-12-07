// object objHouseFloat (index 80)
// sprite: sprHouseParts
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2+random(2)
image_yscale=2+random(2)
depth=300-50*image_xscale
vspeed=-1-image_xscale*0.5
image_speed=0
image_index=floor(random(4))
image_angle=random(360)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y<-sprite_width*image_xscale*0.75 instance_destroy()
// --- end code ---
