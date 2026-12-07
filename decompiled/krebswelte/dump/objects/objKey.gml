// object objKey (index 10)
// sprite: sprKey
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
with parEnemy {if place_meeting(x,y,objKey) instance_destroy()}
// --- end code ---

// ===== EVENT: collision with objPlayer (type=4, subtype=2) =====
// --- code action ---
sound_play(sndkey)
with objNextDoor locked=0
instance_destroy()
// --- end code ---
