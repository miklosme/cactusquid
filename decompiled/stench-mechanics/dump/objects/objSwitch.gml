// object objSwitch (index 19)
// sprite: sprSwitch
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if instance_exists(objMessage) exit
if place_meeting(x,y,objPlayer)
{
global.index=index
image_index+=1
with objLight {if index=global.index {if on=1 {on=0 image_index=0} else {on=1 image_index=1}}}
}
// --- end code ---
