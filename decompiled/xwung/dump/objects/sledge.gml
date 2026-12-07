// object sledge (index 1)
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
if point_distance(x,y,player.x,player.y)>12
{
add=(point_distance(x,y,player.x,player.y)-12)*0.0075
if add<0 add=0
motion_add(point_direction(x,y,player.x,player.y),add)
}
if speed>24 speed=24
if instance_exists(boss)
{
hit=collision_line(x,y,player.x,player.y,bosspiece,1,1)
if hit>0 {with hit {amount=1 if energie>0 energie-=1 else instance_destroy()}}
}
else
{
hit=collision_line(x,y,player.x,player.y,enemy,1,1)
if hit>0 {with hit {with my_id instance_destroy() instance_destroy()}}
}
// --- end code ---

// ===== EVENT: collision with bossturret (type=4, subtype=15) =====
// --- code action ---
if speed>4 
{
speed-=4
with other instance_destroy()
}
else move_bounce_all(1)
// --- end code ---

// ===== EVENT: collision with bosspart (type=4, subtype=14) =====
// --- code action ---
if speed>4 
{
speed-=4
with other 
{
instance_destroy()
}
}
else move_bounce_all(1)
// --- end code ---
