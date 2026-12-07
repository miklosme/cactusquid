// object objGamma (index 5)
// sprite: sprGamma
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=100
x=334
y=434
hspeed=1
vspeed=-1
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if speed>0 {
speed=0
alarm[0]=90
} else {
if visible=1 {
visible=0
alarm[0]=120
} else {
/*visible=1
x=334
y=434
hspeed=1
vspeed=-1
alarm[0]=100*/
room_goto_next()
}
}
// --- end code ---

// ===== EVENT: other game_start (type=7, subtype=2) =====
// --- code action ---
sound_loop(music)
// --- end code ---
