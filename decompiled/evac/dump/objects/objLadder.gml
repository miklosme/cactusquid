// object objLadder (index 5)
// sprite: sprLadder
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if place_free(x,y+8) and !place_meeting(x,y+8,objLadder) {global.my_x=x with objLadder {if x=global.my_x gravity=0.1}}
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=1) =====
// --- code action ---
instance_destroy()
repeat (8)
{
my_id=instance_create(x+8,y+8,objExplosion)
my_id.direction=random(360)
my_id.speed=2+random(2)
my_id.friction=0.15
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snapped()
// --- end code ---
