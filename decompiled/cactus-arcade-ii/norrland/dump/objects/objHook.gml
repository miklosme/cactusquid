// object objHook (index 79)
// sprite: sprHook
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
image_blend=make_color_hsv(0,0,150)
image_speed=0.15
gravity=0.5
previous_y=y
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y>264 and previous_y<264{
hspeed=0
my_id=instance_create(x,264,objWaterSplash)
gravity=0
sound_play(sndHookWater)
} if hspeed=0 {if speed>1 speed*=0.925 else speed=0}
previous_y=y
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
