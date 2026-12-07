// object objBomb (index 7)
// sprite: sprBomb
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
gravity=0.15
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !place_free(x,y) {
sound_play(sndExplode1)
sound_play(sndExplode2)
sound_play(sndExplode3)
sound_play(sndExplode4)
global.x=x
global.y=y
with objBlock {
if point_distance(x,y,global.x,global.y)<22 {
repeat (12) {
my_id=instance_create(x+random(8),y+random(8),objBreak)
my_id.image_blend=image_blend
my_id.direction=point_direction(x+4,y+4,my_id.x,my_id.y)
my_id.speed=random(1)
}
instance_destroy()
}
}

with objBurnable {
if point_distance(x,y,global.x,global.y)<22 {
repeat (12) {
my_id=instance_create(x-4+random(8),y-4+random(8),objBreak)
my_id.image_blend=image_blend
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(1)
}
instance_destroy()
}
}

instance_destroy()
i=0
repeat (8) {
my_id=instance_create(x-6+random(12),y-6+random(12),objExplosion)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(4)
my_id.friction=0.1
}
}
// --- end code ---
