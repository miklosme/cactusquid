// object objRadar (index 11)
// sprite: sprRadar
// mask: -1
// parent: objDangerous
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=c_red
if x<384 and y<384 image_angle=315
if x>384 and y<384 image_angle=225
if x>384 and y>384 image_angle=135
if x<384 and y>384 image_angle=45
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle+=1
exit
if x<384 and y<384 image_angle-=1
if x>384 and y<384 image_angle+=1
if x>384 and y>384 image_angle-=1
if x<384 and y>384 image_angle+=1
// --- end code ---
