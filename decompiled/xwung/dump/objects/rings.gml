// object rings (index 5)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
r1=12
r2=12
r3=12
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if r1<640 r1+=4 else instance_destroy()
r2+=5
r3+=6
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(make_color_hsv(20+random(30),random(255),255))
draw_circle(x,y,r1,1)
draw_circle(x,y,r2,1)
draw_circle(x,y,r3,1)
// --- end code ---
