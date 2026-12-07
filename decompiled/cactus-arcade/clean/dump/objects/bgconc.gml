// object bgconc (index 80)
// sprite: sprite71
// mask: -1
// parent: -100
// solid=0 visible=1 depth=15 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
vspeed=2
created=0
image_speed=0
image_index=floor(random(7))
if round(random(1))=0
{
image_index=floor(random(2))
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(player) image_alpha=1-(point_distance(x,y,player.x,player.y)/600) else image_alpha=1-(point_distance(x,y,320,400)/600)
if y>528 instance_destroy()
image_blend=bg_lay.image_blend
// --- end code ---
