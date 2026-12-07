// object bullet (index 0)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
width=10
bomb=-1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if width>0 width-=0.15 else instance_destroy()
if bomb=-1
{
if instance_exists(enemy) 
{
myid=instance_nearest(x,y,enemy)
motion_add(point_direction(x,y,myid.x,myid.y),0.3)
if speed>6 speed=6
}
}
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=6) =====
// --- code action ---
if other.energie>0 other.energie-=1 else {with other instance_destroy()}
move_bounce_all(0)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if my_id>-1 
{
if instance_exists(my_id)
{
draw_set_color(c_yellow)
draw_line_width(x,y,my_id.x,my_id.y,width)
if bomb=1 and instance_exists(player)
{
draw_set_color(c_yellow)
draw_line_width(x,y,player.x,player.y,width*0.5)
}
}
}
// --- end code ---
