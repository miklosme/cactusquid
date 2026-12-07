// object p1 (index 0)
// sprite: sprite0
// mask: -1
// parent: obj_p
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
angle=point_direction(p2.x,p2.y,x,y)
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
y+=2
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
x+=2
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
y-=2
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
x-=2
// --- end code ---

// ===== EVENT: keyboard space (type=5, subtype=32) =====
// --- code action ---
if lasershot>0
{
lasershot-=1
my_id=instance_create(p1.x,p1.y,laser)
my_id.master=p1
my_id.player=1
exit
}
my_id=instance_create(x,y,bullet)
my_id.direction=point_direction(p2.x,p2.y,x,y)
my_id.player=1
gameplay.shots+=1
if threeshot>0
{
dist=lengthdir_x(32,my_dir)
my_dir+=2
gameplay.shots+=2
threeshot-=1
my_id=instance_create(x,y,bullet)
my_id.direction=point_direction(p2.x,p2.y,x+lengthdir_x(dist,angle-90),y+lengthdir_y(dist,angle-90))
my_id.player=1
my_id=instance_create(x,y,bullet)
my_id.direction=point_direction(p2.x,p2.y,x+lengthdir_x(dist,angle+90),y+lengthdir_y(dist,angle+90))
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
draw_line(x,y,p1.x,y)
draw_line(p1.x,p1.y,p1.x,y)
}
with power_up
{
draw_set_alpha(alpha)
draw_set_color(c_lime)
draw_line(x,y,x,p1.y)
draw_line(p1.x,p1.y,x,p1.y)
}
draw_set_alpha(1)
if p2.electro>0 and keyboard_check(vk_space)
{
draw_set_color(c_white)
with enemy 
{
if image_blend=c_white
{
if point_distance(x,y,p1.x,p1.y)<80
{
draw_elect(point_distance(x,y,p1.x,p1.y),point_direction(x,y,p1.x,p1.y))
if electro>0 electro-=1 else {my_id=instance_create(x,y,bullet) my_id.speed=0 my_id.player=1 my_id.alarm[0]=2}
}
}
}
}
draw_sprite_ext(sprite_index,image_index,x,y,1,1,0,c_lime,1)
gameplay.x1=x
gameplay.y1=y
// --- end code ---

// ===== EVENT: keyrelease space (type=10, subtype=32) =====
// --- code action ---
with laser
{
if player=1 instance_destroy()
}
// --- end code ---
