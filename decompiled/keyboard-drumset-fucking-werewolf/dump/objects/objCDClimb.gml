// object objCDClimb (index 70)
// sprite: sprCd
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1000 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
global.showcd=1
image_speed=0.2
// --- end code ---

// ===== EVENT: collision with objPlayer (type=4, subtype=0) =====
// --- code action ---
instance_destroy()
global.getcd=1
sound_play(sndCD)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
