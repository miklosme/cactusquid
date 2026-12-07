// object objDeadBeast (index 20)
// sprite: sprDeadBeast
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
repeat (5)
{
my_id=instance_create(x-4+random(8),y,objCancerSpider)
my_id.vspeed=-2-random(1)
my_id.direction+=-20+random(40)
}
repeat (5+round(random(8)))
{
my_id=instance_create(x+8,y+8,objCoin)
my_id.vspeed=-1-random(0.5)
my_id.direction+=-30+random(60)
my_id.value=my_id.value*2
}
// --- end code ---
