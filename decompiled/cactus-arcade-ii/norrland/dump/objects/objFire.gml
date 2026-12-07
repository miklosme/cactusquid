// object objFire (index 0)
// sprite: sprFire
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=512/16
image_yscale=4
image_speed=0
amount=1
time=800
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if time>0 time-=1 else {
if amount>0 amount-=0.005
}
if round(random(3))=2 {
image_blend=make_color_hsv(random(30),150,180*amount)
image_index=random(32*amount)
image_yscale=2+(2+random(2))*amount
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_background(background0,0,8)
draw_snap()
// --- end code ---
