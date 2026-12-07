// object objCutHead (index 93)
// sprite: sprCutHead
// mask: -1
// parent: objSolid
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=6

image_blend=make_color_hsv(120,80,120)
image_speed=0
background_color=make_color_hsv(220,80,80)
instance_create(room_width-64,240,objKnife)
sound_loop(sndCutHeadBg)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if place_meeting(x,y,objKnife) {
if image_index<2 image_index+=0.25
}
image_blend=make_color_hsv(120,80-image_index*40,120+image_index*20)
color=image_blend
image_blend=c_black
x-=image_xscale
y-=image_xscale
draw_snap()
x+=image_xscale
y+=image_xscale
image_blend=color
draw_snap()
// --- end code ---
