// object expl (index 7)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
diradd=-25+random(50)
number=4+round(random(10))
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
direction+=diradd
if number>0 number-=1 else instance_destroy()
instance_create(x,y,blip)
// --- end code ---
