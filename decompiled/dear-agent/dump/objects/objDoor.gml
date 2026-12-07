// object objDoor (index 16)
// sprite: sprTeleporterOff
// mask: -1
// parent: -100
// solid=0 visible=1 depth=2 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if room=rmBetween {
if objCage.image_index=2 {if sprite_index=sprTeleporterOff {sound_play(sndTeleportActivate) sprite_index=sprTeleporterOn}}
exit
}
if !instance_exists(objBurnable) {if sprite_index=sprTeleporterOff {sound_play(sndTeleportActivate) sprite_index=sprTeleporterOn}}
// --- end code ---
