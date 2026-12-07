// object bomb (index 3)
// sprite: sprite2
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
target=-100
add=0.1
if instance_exists(enemy)
{
target=instance_nearest(x,y,enemy)
aim_x=-target.sprite_width*0.35+random(target.sprite_width*0.7)
aim_y=-target.sprite_height*0.35+random(target.sprite_height*0.7)
}
else instance_destroy()
length=-1
dir=-1
draw_x=0
draw_y=0
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if length>-1 and instance_exists(target)
{
image_angle=dir+target.image_angle
if instance_exists(target)
{
x=target.x+lengthdir_x(length,dir+target.image_angle)
y=target.y+lengthdir_y(length,dir+target.image_angle)
}
else {length=-1 dir=-1}
if gameplay.alarm[0]=40
{
repeat (8)
{
my_id=instance_create(x-12+random(24),y-12+random(24),explosion)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(3)
}
sound_play(bombsnd)
instance_destroy()
target.energie-=5
}
exit
}
if instance_exists(target)
{
motion_add(point_direction(x,y,target.x+aim_x,target.y+aim_y),add)
if point_distance(x,y,target.x,target.y)<64 direction=point_direction(x,y,target.x+aim_x,target.y+aim_y)
}
else motion_add(point_direction(x,y,320,-400),add)
if speed>16 speed=16
add+=0.025
image_angle+=speed
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=6) =====
// --- code action ---
speed=0
if dir=-1
{
target=other.id
dir=point_direction(other.x,other.y,x,y)-other.image_angle
length=point_distance(other.x,other.y,x,y)
if !target=other.id 
{
aim_x=-target.sprite_width*0.35+random(target.sprite_width*0.7)
aim_y=-target.sprite_height*0.35+random(target.sprite_height*0.7)
}
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if !instance_exists(target) instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if instance_exists(target)
{
if global.inverted=0 draw_set_color(c_black) else draw_set_color(c_white)
draw_set_alpha(0.1+random(0.2))
draw_line(x,y,target.x+aim_x,target.y+aim_y)
if instance_exists(player) draw_line(x,y,player.x,player.y)
draw_sprite_ext(aim_spr,global.inverted,target.x+aim_x+draw_x,target.y+aim_y+draw_y,image_xscale,image_yscale,image_angle-0.1+random(0.2),image_blend,0.3+random(0.2))
draw_set_alpha(1)
}

draw_sprite_ext(sprite_index,global.inverted,x+draw_x,y+draw_y,image_xscale,image_yscale,image_angle-0.1+random(0.2),image_blend,image_alpha)
draw_x+=-0.1+random(0.2)
draw_y+=-0.1+random(0.2)
if round(random(20))=2 draw_x=0
if round(random(20))=2 draw_y=0
// --- end code ---
