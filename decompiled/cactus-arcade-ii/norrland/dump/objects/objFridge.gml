// object objFridge (index 35)
// sprite: sprFridge
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=5
image_yscale=8
image_blend=make_color_hsv(130,0,180)
instance_create(x,y,objBeer)
image_speed=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if place_meeting(x,y,objPlayerHouse) {
if image_index=0 sound_play(sndOpenFridge)
if image_index<4 image_index+=0.25
} else {
if image_index=4 sound_play(sndCloseFridge)
if image_index>0 image_index-=0.25
}
x-=image_xscale
y-=image_xscale
image_blend=c_black
draw_snap()
image_blend=make_color_hsv(100,0,180)
y+=image_xscale
x+=image_xscale
draw_snap()
// --- end code ---
