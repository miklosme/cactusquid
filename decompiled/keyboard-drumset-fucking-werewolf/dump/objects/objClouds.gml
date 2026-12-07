// object objClouds (index 12)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(20))=2 {
if round(random(1)) instance_create(-100,random(room_height),objCloud) else instance_create(room_width+100,random(room_height),objCloud)
}

if round(random(20))=2 {
if round(random(1)) my_id=instance_create(-100,-100,objCloud) else my_id=instance_create(room_width+100,-100,objCloud)
my_id.x=random(room_width)
my_id.y=-my_id.sprite_height*my_id.image_yscale
}
// --- end code ---
