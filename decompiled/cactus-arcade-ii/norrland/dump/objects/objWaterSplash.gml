// object objWaterSplash (index 80)
// sprite: sprWaterSplash
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(0,0,180)
image_speed=0.2
image_xscale=5
image_yscale=4
sound_play(sndHookWater)
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---
