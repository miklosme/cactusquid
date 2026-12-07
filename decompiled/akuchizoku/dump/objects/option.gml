// object option (index 6)
// sprite: sprite7
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-9 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
reload=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
x=player.my_x[number]
y=player.my_y[number]
if reload>0 reload-=1
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if player.rage>0 exit
if reload=0
{
my_id=instance_create(x+16,y,bullet)
my_id.hspeed=12
my_id.image_blend=c_yellow
my_id.direction-=-4+random(8)
reload=16
}
// --- end code ---

// ===== EVENT: keyboard X (type=5, subtype=88) =====
// --- code action ---
if player.rage>0 exit
if reload=0 and player.missiles>0
{
repeat (5)
{
my_id=instance_create(x+16,y,bullet)
my_id.hspeed=12-random(1)
my_id.image_blend=c_yellow
my_id.direction-=-8+random(16)
reload=60
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
