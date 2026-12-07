// object objMoosehead (index 123)
// sprite: sprMooseManTransform
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=40
image_index=1
image_speed=0
image_xscale=12
image_yscale=16
image_blend=make_color_hsv(30,100,120)
background_color=make_color_hsv(240,100,60)
sound_play(sndIntro)
sound_play(sndIntro2)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
image_speed=0.25
if sprite_index=sprMooseMan {
hspeed=8
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=sprMooseManTransform {
sprite_index=sprMooseManCut
alarm[0]=30
image_speed=0
exit
}
if sprite_index=sprMooseManCut {
sprite_index=sprMooseMan
image_speed=0
alarm[0]=20
exit
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
room_goto_next()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
