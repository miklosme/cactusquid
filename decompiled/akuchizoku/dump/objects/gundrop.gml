// object gundrop (index 64)
// sprite: sprite80
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2+random(0.4)
image_xscale=4
image_yscale=4
gravity_direction=245
gravity=0.2
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y>420 {vspeed=-abs(vspeed) y=420 if image_speed>0 image_speed-=0.1}
if speed>4 speed=4
if x<-60 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
