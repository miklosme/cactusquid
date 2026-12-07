// object objMosquitoAttack (index 98)
// sprite: sprBlock
// mask: -1
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
move_contact_solid(270,-1)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(objPlayer) {
if objPlayer.x>x {
if other.speed=0 and other.gravity=0 {
room_persistent=1
global.my_room=rmMosquito
global.text="JA HAR EN MYGGA#EFTER MIG!"
global.subtext="A MOSQUITO'S#AFTER ME!"
instance_destroy()
room_goto(rmMessage)
}
}
}
// --- end code ---
