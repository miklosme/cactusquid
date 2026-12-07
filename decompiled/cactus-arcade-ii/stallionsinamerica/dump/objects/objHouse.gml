// object objHouse (index 5)
// sprite: sprHouse
// mask: -1
// parent: objBlock
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_yscale=6+random(4)
image_xscale=2+random(4)
my_id=instance_create(x-16,y,objLadder)
my_id.image_yscale=image_yscale+0.35
my_id=instance_create(x+image_xscale*32-2,y,objLadder)
my_id.image_yscale=image_yscale+0.35
image_blend=global.color
// --- end code ---
