// object blood (index 9)
// sprite: sprite9
// mask: -1
// parent: temp
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
scalex=1+random(0.75)
scaley=1+random(0.75)
image_xscale=0.1
image_yscale=0.1
image_angle=random(360)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(6))=1 image_angle+=-1+random(2)
if image_xscale<scalex image_xscale+=0.15
if image_yscale<scaley image_yscale+=0.15
// --- end code ---
