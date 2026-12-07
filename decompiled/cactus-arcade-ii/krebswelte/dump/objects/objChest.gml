// object objChest (index 11)
// sprite: sprChest
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
contents=0
image_speed=0
with parEnemy {if place_meeting(x,y,objKey) instance_destroy()}
money=4+floor(random(12))
// --- end code ---

// ===== EVENT: collision with objPlayer (type=4, subtype=2) =====
// --- code action ---
if image_index=0
{
sound_play(open1)
image_index=1
repeat money
{
my_id=instance_create(x+8,y+5,objCoin)
my_id.vspeed=-1-random(0.5)
my_id.direction+=-30+random(60)
}
}
// --- end code ---
