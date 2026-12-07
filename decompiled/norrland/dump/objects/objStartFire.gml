// object objStartFire (index 73)
// sprite: sprFireStarter
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=16
image_yscale=10
image_blend=make_color_hsv(0,100,150)
image_speed=0
sound_loop(sndStartFireBg)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_speed>0 and image_speed<1 image_speed-=0.004
if image_speed>=1 and sprite_index=sprFireStarter {
instance_create(x,y,objFireStarted)
sprite_index=sprFireStarted
sound_play(sndBurn)
}
if sprite_index=sprFireStarted {
background_color=make_color_hsv(100+random(100),random(200),120)
}
// --- end code ---

// ===== EVENT: other room_end (type=7, subtype=5) =====
// --- code action ---
sound_stop(sndStartFireBg)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
color=image_blend
x-=image_xscale
y-=image_xscale
image_blend=c_dkgray
draw_snap()
image_blend=color
y+=image_xscale
x+=image_xscale
draw_snap()
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
image_speed+=0.05
// --- end code ---
