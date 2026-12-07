// object bombbullet (index 82)
// sprite: sprite116
// mask: -1
// parent: player_shot
// solid=0 visible=1 depth=-11 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
damage=4
life=120-random(10)
alarm[0]=30
on=0
image_speed=0.25
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if on<=0 exit
instance_destroy()
instance_create(x,y,bblip)
on-=1
player_create.bsnd1=1
my_id=instance_create(x,y,bombbullet)
my_id.direction=direction+120
if on>0 my_id.friction=0.05
my_id.speed=4
my_id.on=on
my_id=instance_create(x,y,bombbullet)
my_id.direction=direction-120
if on>0 my_id.friction=0.05
my_id.on=on
my_id.speed=4
my_id=instance_create(x,y,bombbullet)
my_id.direction=direction
if on>0 my_id.friction=0.05
my_id.speed=4
my_id.on=on
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=8) =====
// --- code action ---
instance_destroy()
instance_create(x,y,bblip)
if other.energie>0 other.energie-=damage
with other
{
if variable_local_exists("alpha")
{
if alpha<=0 alpha=1
}
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
