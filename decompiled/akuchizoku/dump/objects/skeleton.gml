// object skeleton (index 129)
// sprite: skeletonspr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
image_xscale=4
image_yscale=4
if room=enemy_editor exit
depth=2
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if room=enemy_editor exit
if !instance_exists(master) {vspeed=1.5 hspeed=-2} else exit
if round(random(8))=1 {my_id=instance_create(x+random(64),y+random(64),redsmoke) my_id.gravity=0.05+random(0.05) my_id.gravity_direction=90}
// --- end code ---

// ===== EVENT: collision with skeleton (type=4, subtype=129) =====
// --- code action ---
if other.id>id instance_destroy()
// --- end code ---

// ===== EVENT: mouse right_button (type=6, subtype=1) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if room=enemy_editor exit
if y>580 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
