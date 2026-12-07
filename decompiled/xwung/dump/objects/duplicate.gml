// object duplicate (index 6)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
friction=0.05
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle=point_direction(x,y,player.x,player.y)+90
length=point_distance(sledge.x,sledge.y,player.x,player.y)
dir=point_direction(sledge.x,sledge.y,player.x,player.y)
x=player.x+lengthdir_x(length,dir)
y=player.y+lengthdir_y(length,dir)
if instance_exists(boss)
{
hit=collision_line(x,y,player.x,player.y,enemybullet,1,1)
if hit>0 {with hit instance_destroy()}
}
else
{
hit=collision_line(x,y,player.x,player.y,debris,1,1)
if hit>0 {with hit instance_destroy()}
}
// --- end code ---
