// object objSleepAttack (index 101)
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
if global.twigs>0 {
global.twigs=0
global.my_room=rmStartFire
global.text="BÖRJAR BLI KALLT#FÅR GÖRA UPP#EN ELD!"
global.subtext="GETTING COLD#SHOULD START#A FIRE!"
instance_destroy()
room_goto(rmMessage)
} else {
global.my_room=rmFallAsleep
global.text="BÖRJAR BLI TRÖTT#SKA NOG SOVA LITE!"
global.subtext="GETTING TIRED#I SHOULD SLEEP!"
instance_destroy()
room_goto(rmMessage)
}
}
}
}
// --- end code ---
