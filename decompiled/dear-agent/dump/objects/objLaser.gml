// object objLaser (index 5)
// sprite: sprLaser
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=1
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
instance_destroy()
instance_create(x,y,objSparks)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(make_color_hsv(random(50),random(255),255))
if instance_exists(objPlayer) draw_line(x,objPlayer.y-1,objPlayer.x,objPlayer.y-1)
// --- end code ---
