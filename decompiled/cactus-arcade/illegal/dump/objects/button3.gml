// object button3 (index 27)
// sprite: sprite16
// mask: -1
// parent: button
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if global.colors=0 image_blend=global.color else image_blend=c_blue
on=1
image_speed=0
image_angle=-180
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player) {with button {if on=0 {on=1 sound_play(pickup)}}}
image_index=on
image_alpha=0.5+random(0.5)
// --- end code ---

// ===== EVENT: collision with enemy_bullet (type=4, subtype=23) =====
// --- code action ---
with other instance_destroy()
if on=1 on=0 else on=1
global.on=on
with button global.on+=on
if global.on=0 {with barrier visible=0} else {with barrier visible=1}
sound_play(pickup)
// --- end code ---
