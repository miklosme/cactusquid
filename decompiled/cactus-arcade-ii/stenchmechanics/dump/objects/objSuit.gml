// object objSuit (index 14)
// sprite: sprSuit
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if !instance_exists(objPlayer) exit
if place_meeting(x,y,objPlayer) and objPlayer.naked=1
{
with objPlayer
{
fade_out()
sprite_index=sprPlayer
with objSuit instance_destroy()
instance_create(x,y,objFader)
naked=0
}
}
// --- end code ---
