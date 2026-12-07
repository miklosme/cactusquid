// object objLamp (index 3)
// sprite: sprLamp
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if place_free(x,y-2) {image_index=1 gravity=0.5}
if vspeed>8 vspeed=8
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=1) =====
// --- code action ---
with other {
instance_destroy()
instance_create(x,y,objBurningBlock)
}
repeat (3)
{
my_id=instance_create(x+8,y+8,objExplosion)
my_id.direction=random(360)
my_id.speed=2+random(2)
my_id.friction=0.15
}
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snapped()
// --- end code ---
