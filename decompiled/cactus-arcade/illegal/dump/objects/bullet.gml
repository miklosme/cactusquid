// object bullet (index 2)
// sprite: sprite2
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if global.colors=1 image_blend=c_yellow else image_blend=global.color
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
sound_play(hit)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_alpha=0.5+random(0.5)
// --- end code ---

// ===== EVENT: collision with object16 (type=4, subtype=16) =====
// --- code action ---
direction=point_direction(other.x,other.y,xprevious,yprevious)
// --- end code ---

// ===== EVENT: collision with shoot_door (type=4, subtype=8) =====
// --- code action ---
if other.visible=1 {instance_destroy()}
// --- end code ---

// ===== EVENT: collision with armed_door (type=4, subtype=7) =====
// --- code action ---
if other.visible=1 instance_destroy()
// --- end code ---

// ===== EVENT: collision with door (type=4, subtype=3) =====
// --- code action ---
if other.visible=1 instance_destroy()
// --- end code ---

// ===== EVENT: collision with wall (type=4, subtype=1) =====
action_kill_object();
