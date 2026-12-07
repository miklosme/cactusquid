// object saver (index 15)
// sprite: sprite15
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
image_speed=0
if room=global.saveroom image_index=1
// --- end code ---

// ===== EVENT: collision with player (type=4, subtype=12) =====
// --- code action ---
global.saveroom=room
global.type=other.object_index
if image_index=0 sound_play(select) image_index=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
