// object objBigChicken (index 8)
// sprite: sprChicken
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=4
vspeed=-2
image_speed=0.125
image_blend=c_white
sound_play(sndFlyAway)
sound_stop(sndBuild)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y<200 {
instance_destroy()
sound_play(sndBurn)
my_id=instance_create(x,y,objBurningChicken)
my_id.image_xscale*=2
my_id.image_yscale*=2
my_id.gravity=0.05
my_id.vspeed=-2
my_id.alarm[0]=250
i=0
repeat (8) {
my_id=instance_create(x,y,objSmoke)
my_id.direction=i*45
my_id.speed=5
i+=1
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
