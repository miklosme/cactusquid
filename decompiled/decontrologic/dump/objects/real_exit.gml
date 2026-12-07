// object real_exit (index 23)
// sprite: exit_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: collision with you (type=4, subtype=1) =====
// --- code action ---
if keyboard_check(vk_up) 
{
with you instance_destroy()
room=endroom
}
// --- end code ---
