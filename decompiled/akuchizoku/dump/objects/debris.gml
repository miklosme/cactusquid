// object debris (index 77)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
onsmoke=0
image_xscale=4
image_yscale=4
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if onsmoke=1 
{
if round(random(2))=0 {my_id=instance_create(x-16+random(32),y-16+random(32),smoke) my_id.hspeed=2}
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_blend=merge_color(color,background_color,0.2)
draw_sprite_snap()
// --- end code ---
