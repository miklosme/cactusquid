// object objEquipment (index 17)
// sprite: objEquipment
// mask: -1
// parent: objBurnable
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
random_set_seed(x+y*3) image_index=floor(random(1000))
image_speed=0
energie=15
move_contact_solid(270,32)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !place_free(x,y) {
sound_play(choose(sndExplode1,sndExplode4,sndExplode3,sndExplode2))
repeat (12) {
my_id=instance_create(x-3+random(6),y-3+random(6),objBreak)
my_id.image_blend=c_black
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(0.5)
}
instance_destroy()
}
// --- end code ---
