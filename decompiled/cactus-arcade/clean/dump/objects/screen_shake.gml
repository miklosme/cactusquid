// object screen_shake (index 56)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
start_shake=25
shake_minus=1
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
view_wview[0]=640
view_xview[0]=0
view_hview[0]=480
view_yview[0]=0
view_angle[0]=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
view_wview[0]=640-random(start_shake)
view_xview[0]=(640-view_wview[0])*0.5
view_hview[0]=480-random(start_shake)
view_yview[0]=(480-view_hview[0])*0.5
view_angle[0]=random(start_shake*0.1)
if start_shake>0 start_shake-=shake_minus else instance_destroy()
// --- end code ---
