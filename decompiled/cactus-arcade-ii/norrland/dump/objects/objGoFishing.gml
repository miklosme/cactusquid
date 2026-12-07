// object objGoFishing (index 97)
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

// ===== EVENT: collision with objPlayer (type=4, subtype=45) =====
// --- code action ---
if other.speed=0 and other.gravity=0 {
instance_activate_all()
objPlayer.y=-10
objPlayer.x=objLandscape.lake_x2+64
objBoat.x=objLandscape.lake_x2-100
with objPlayer move_contact_solid(270,-1)
room_persistent=1
global.my_room=rmFishing
global.text="DAGS ATT#FISKA LITE!"
global.subtext="TIME FOR#SOME FISHING!"
room_goto(rmMessage)
}
// --- end code ---
