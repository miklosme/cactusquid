// object appearfloor (index 6)
// sprite: sprite1
// mask: -1
// parent: heightchanger
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
size=0
draw_set_color(c_white)
z2=0
z1=0
on=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if on=1 {if size<1 size+=0.05 exit}
if point_distance(x,y,player.x,player.y)<50 and player.z>=0
{
if size<1 size+=0.05 
}
else 
{
if instance_exists(native)
{
if point_distance(x,y,instance_nearest(x,y,native).x,instance_nearest(x,y,native).y)<50
{
if size<1 size+=0.05 
}
else
{
if instance_exists(bullet)
{
if point_distance(x,y,instance_nearest(x+8,y+8,bullet).x,instance_nearest(x+8,y+8,bullet).y)<50
{
if size<1 size+=0.05 
}
else
{
if size>0 size-=0.05 else size=0
}
}
else
{
if size>0 size-=0.05 else size=0
}
}
}
else
{
if instance_exists(bullet)
{
if point_distance(x,y,instance_nearest(x+8,y+8,bullet).x,instance_nearest(x+8,y+8,bullet).y)<50
{
if size<1 size+=0.05 
}
else
{
if size>0 size-=0.05 else size=0
}
}
else
{
if size>0 size-=0.05 else size=0
}
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if size>0 d3d_draw_floor(x+7*(1-size),y+7*(1-size),z2,x+8+7*size,y+8+7*size,z2,-1,1,1)
// --- end code ---
