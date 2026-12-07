// object collector (index 13)
// sprite: sprite13
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
shake=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
restart_game()
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
view_xview[0]=-shake*0.5+random(shake)
view_yview[0]=-shake*0.5+random(shake)
if shake>0 shake-=1
if instance_exists(soul) 
{
if image_index<3 image_index+=0.25
}
else
{
if image_index>0 image_index-=0.25
}
if !instance_exists(player) and !instance_exists(objective)
{
next_mission()
}
// --- end code ---
