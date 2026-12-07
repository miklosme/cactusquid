// object objPee (index 113)
// sprite: sprDrop
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=6+random(3)
image_yscale=image_xscale
image_speed=0
gravity=1
image_blend=c_orange
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if gravity>0 {
if y+vspeed>416 or place_meeting(x,y,objAnt) {
gravity=0
speed=0
image_speed=0.3
sound_play(sndStep)
}
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
