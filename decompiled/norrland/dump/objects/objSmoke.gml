// object objSmoke (index 4)
// sprite: sprSmoke
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
gravity=0.2
gravity_direction=90
image_xscale=3
image_yscale=3
image_blend=merge_color(c_gray,c_dkgray,random(1))
image_index=random(360)
image_speed=0.1+random(0.1)
image_angle=45*round(random(1))
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(5))=2 image_blend=merge_color(c_gray,c_dkgray,random(1))
if speed>5 speed=5
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y<0 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
