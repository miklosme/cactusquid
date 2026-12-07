// object p2 (index 1)
// sprite: sprite0
// mask: -1
// parent: obj_p
// solid=0 visible=1 depth=2 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
angle=point_direction(p1.x,p1.y,x,y)
// --- end code ---

// ===== EVENT: keyboard W (type=5, subtype=87) =====
// --- code action ---
y-=2
// --- end code ---

// ===== EVENT: keyboard S (type=5, subtype=83) =====
// --- code action ---
y+=2
// --- end code ---

// ===== EVENT: keyboard D (type=5, subtype=68) =====
// --- code action ---
x+=2
// --- end code ---

// ===== EVENT: keyboard A (type=5, subtype=65) =====
// --- code action ---
x-=2
// --- end code ---

// ===== EVENT: keyboard space (type=5, subtype=32) =====
// --- code action ---
if lasershot>0
{
lasershot-=1
my_id=instance_create(p2.x,p2.y,laser)
my_id.master=p2
my_id.player=2
exit
}
my_id=instance_create(x,y,bullet)
my_id.direction=point_direction(p1.x,p1.y,x,y)
my_id.player=2
gameplay.shots+=1
if threeshot>0
{
dist=lengthdir_x(32,my_dir)
my_dir+=2
gameplay.shots+=2
threeshot-=1
my_id=instance_create(x,y,bullet)
my_id.direction=point_direction(p1.x,p1.y,x+lengthdir_x(dist,angle-90),y+lengthdir_y(dist,angle-90))
my_id.player=1
my_id=instance_create(x,y,bullet)
my_id.direction=point_direction(p1.x,p1.y,x+lengthdir_x(dist,angle+90),y+lengthdir_y(dist,angle+90))
my_id.player=1
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if x<0 x=0 if x>room_width x=room_width
if y<0 y=0 if y>room_height y=room_height
with enemy
{
draw_set_alpha(alpha)
draw_set_color(c_red)
draw_line(x,y,x,p2.y)
draw_line(p2.x,p2.y,x,p2.y)
}
with power_up
{
draw_set_alpha(alpha)
draw_set_color(c_yellow)
draw_line(x,y,p2.x,y)
draw_line(p2.x,p2.y,p2.x,y)
}
draw_set_alpha(1)
if electro>0 and keyboard_check(vk_space)
{
electro-=1
draw_set_color(c_white)
draw_elect(point_distance(x,y,p1.x,p1.y),point_direction(x,y,p1.x,p1.y))
hit=collision_line(x,y,p1.x,p1.y,enemy,0,1)
if hit>0
{
if hit.image_blend=c_white {with hit {my_id=instance_create(x,y,bullet) my_id.speed=0 my_id.player=1+round(random(1))}}
}
with enemy 
{
if image_blend=c_white
{
if point_distance(x,y,p2.x,p2.y)<80
{
draw_elect(point_distance(x,y,p2.x,p2.y),point_direction(x,y,p2.x,p2.y))
if electro>0 electro-=1 else {my_id=instance_create(x,y,bullet) my_id.speed=0 my_id.player=2 my_id.alarm[0]=2}
}
}
}
}
else
{
draw_set_color(c_white)
draw_line(x,y,p1.x,p1.y)
}
draw_sprite_ext(sprite_index,image_index,x,y,1,1,0,c_yellow,1)
gameplay.x2=x
gameplay.y2=y
// --- end code ---

// ===== EVENT: keyrelease space (type=10, subtype=32) =====
// --- code action ---
with laser
{
if player=2 instance_destroy()
}
// --- end code ---
