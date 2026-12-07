// object level1 (index 20)
// sprite: -1
// mask: -1
// parent: level
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
timeline_index=level1_tl
bg_x=0
bg_speed=0
started=0
timeline_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if started=0 exit
if instance_exists(boss) timeline_speed=0 else timeline_speed=1
if bg_speed<2 bg_speed+=0.02
if bg_x>0 bg_x-=bg_speed else bg_x=638
background_x[0]=floor(bg_x*0.25)*4
background_x[1]=floor((bg_x*2)*0.25)*4
// --- end code ---
