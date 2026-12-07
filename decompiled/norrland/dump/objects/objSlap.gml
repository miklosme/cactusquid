// object objSlap (index 92)
// sprite: sprMosquitePunch
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=960/84
image_yscale=4

hspeed=-32
image_blend=make_color_hsv(20,100,160)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(objMosquitoBig) {
if objMosquitoBig.speed=0 hspeed=abs(hspeed)
}
// --- end code ---

// ===== EVENT: collision with objMosquitoArm (type=4, subtype=91) =====
// --- code action ---
hspeed=abs(hspeed)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if hspeed>0 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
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
