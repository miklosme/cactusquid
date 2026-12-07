// object objComputer (index 8)
// sprite: sprComputer
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=100
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
instance_create(x,y-16,objFire)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if point_distance(x,y,objPlayer.x,objPlayer.y)>200 {
with objPlayer {
my_id=instance_create(x,y-8,objMessage)
my_id.my_text="OH SHIT!"
}
repeat (8)
{
my_id=instance_create(x+8,y+8,objExplosion)
my_id.direction=random(360)
my_id.speed=2+random(2)
my_id.friction=0.15
}
instance_destroy()
random_set_seed(3)
repeat (8) {
my_id=instance_create(x+8,y+8,objFireball)
my_id.direction=45+random(90)
my_id.speed=4+random(3)
}
randomize()
}
// --- end code ---
