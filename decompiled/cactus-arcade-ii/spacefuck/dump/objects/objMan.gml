// object objMan (index 8)
// sprite: sprHuman
// mask: sprMask
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
hspeed=-2+round(random(1))*4
image_xscale=4*sign(hspeed)
image_yscale=4
image_speed=0.25
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if place_meeting(x+image_xscale*2,y,objBlock) or place_free(x+image_xscale*5,y+1) {hspeed=-hspeed image_xscale=-image_xscale}
// --- end code ---

// ===== EVENT: collision with objVehicle (type=4, subtype=0) =====
// --- code action ---
if other.sprite_index=sprSpiderWalk
{
instance_create(x,y,objDead)
instance_destroy()
sound_play(step)
}
// --- end code ---
