// object lowblow_rightbit (index 104)
// sprite: lowblowp1_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
image_speed=0
gravity_direction=270
gravity=0.15
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if x<-150 instance_destroy()
if speed>4 speed=4
if y>380 {sprite_index=lowblowhit1 if vspeed>0 {player_create.shake=8 image_index=1 image_speed=0.2 sound_play(hitground)} speed=0 gravity=0 hspeed=-4 exit}
image_index=direction*0.07
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=lowblowhit1 or sprite_index=lowblowhit2 image_speed=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
