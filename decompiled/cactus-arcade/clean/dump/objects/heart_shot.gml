// object heart_shot (index 9)
// sprite: sprite9
// mask: -1
// parent: enemy_projectile
// solid=0 visible=1 depth=2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
speed=3
image_blend=c_red
start=0
alarm[0]=100
line=1
bounce=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
start=1
// --- end code ---

// ===== EVENT: collision with preheart_shot (type=4, subtype=97) =====
// --- code action ---
if other.id=target and start=1 instance_destroy()
// --- end code ---

// ===== EVENT: collision with heart (type=4, subtype=6) =====
// --- code action ---
if other.id=target and start=1 instance_destroy()
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if !instance_exists(target) and line=0 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_alpha=0.6+random(0.4)
draw_set_alpha(image_alpha)
if line=1
{
if instance_exists(target)
{
if start=1 direction=point_direction(x,y,target.x,target.y)
draw_set_color(c_yellow)
draw_line(x,y,target.x,target.y)
target_x=target.x
target_y=target.y
}
else
{
draw_set_color(c_yellow)
draw_line(x,y,target_x,target_y)
dir=point_direction(target_x,target_y,x,y)
target_x+=lengthdir_x(6,dir)
target_y+=lengthdir_y(6,dir)
if point_distance(target_x,target_y,x,y)<4 line=0
}
}
draw_set_alpha(1)
draw_sprite_ext(sprite_index,image_index,x,y,1,1,0,image_blend,image_alpha)
// --- end code ---
