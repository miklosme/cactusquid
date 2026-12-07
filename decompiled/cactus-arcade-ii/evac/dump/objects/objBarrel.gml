// object objBarrel (index 6)
// sprite: sprBarrel
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: collision with objFire (type=4, subtype=4) =====
// --- code action ---
instance_destroy()
repeat (8) {
my_id=instance_create(x+8,y+8,objFireball)
my_id.direction=45+random(90)
my_id.speed=5+random(6)
}

repeat (8)
{
my_id=instance_create(x+8,y+8,objExplosion)
my_id.direction=random(360)
my_id.speed=2+random(2)
my_id.friction=0.15
}
// --- end code ---
