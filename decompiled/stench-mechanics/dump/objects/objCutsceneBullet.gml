// object objCutsceneBullet (index 51)
// sprite: sprBullet
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: collision with objDoor (type=4, subtype=16) =====
// --- code action ---
instance_destroy()
instance_create(x+image_xscale*16,y,objHit)
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=3) =====
// --- code action ---
instance_destroy()
instance_create(x+image_xscale*16,y,objHit)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
