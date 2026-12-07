// object objBigBird (index 22)
// sprite: sprBigBird
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
image_blend=make_color_hsv(100,150,180)
image_xscale=4
image_yscale=3
times=3
alarm[0]=120
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
global.my_room=rmForrest1
global.text="TILLBAKS TILL#VERKLIGHETEN!"
global.subtext="BACK TO REALITY!"
room_goto(rmMessage)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
image_speed=0.5
sound_play(sndTransform)
image_blend=make_color_hsv(30,150,180)
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if times>0 {
times-=1
alarm[0]=40
image_speed=0
image_blend=make_color_hsv(100,150,180)
} else {
image_speed=0
image_index=5
image_blend=make_color_hsv(0,0,220)
sound_play(sndTransformComplete)
alarm[1]=200
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c_maroon)
draw_rectangle(-100,135,room_width+100,175,0)
draw_rectangle(-100,195,room_width+100,235,0)
draw_rectangle(-100,255,room_width+100,295,0)
draw_rectangle(-100,315,room_width+100,355,0)
draw_snap()
// --- end code ---
