// object objHumanPiece (index 55)
// sprite: sprBodyParts
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
image_xscale=2
image_yscale=2
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
depth=100-(y+56)
if image_index=0 depth+=16
if vspeed>0 vspeed-=0.25 else {
if vspeed<-0.25 vspeed+=0.25 else vspeed=0
}

if hspeed>-10 hspeed-=0.1
// --- end code ---
