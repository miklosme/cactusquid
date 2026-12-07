// object enemy1 (index 3)
// sprite: sprite2
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
target_x=x
target_y=round(random(320))
image_speed=0
alpha=0
reload=100
big_reload=100
image_blend=c_red
electro=30
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if alpha<1 alpha+=0.05 else alpha=1
if x=target_x and y=target_y
{
if reload=100 instance_create(x,y,enemy2)
if reload>0 {reload-=1 image_blend=c_white exit} else
{
reload=100
}
image_blend=c_red
chance=floor(random(2))
if chance=0 target_x=round(random(room_width)) else target_y=round(random(room_height))
}
else
{
if x>target_x x-=1
if x<target_x x+=1
if y<target_y y+=1
if y>target_y y-=1
}
// --- end code ---

// ===== EVENT: collision with laser (type=4, subtype=15) =====
// --- code action ---
if !instance_exists(obj_p) exit
if image_blend=c_red exit
instance_destroy()
repeat(32) instance_create(x-48+random(96),y-48+random(96),glim)
gameplay.blow=1 
if instance_exists(obj_p) gameplay.the_score+=100
gameplay.hits+=1
start_x=x
start_y=y
if other.player=1
{
repeat (abs(p1.x-x)/8)
{
my_id=instance_create(start_x,y,dot)
my_id.image_xscale=6
if p1.x>x start_x+=8 else start_x-=8
}
repeat (abs(p1.y-y)/8)
{
my_id=instance_create(p1.x,start_y,dot)
my_id.image_yscale=6
if p1.y>y start_y+=8 else start_y-=8
}
instance_create(p1.x,p1.y,cross)
}
else
{
repeat (abs(p2.x-x)/8)
{
my_id=instance_create(start_x,p2.y,dot)
my_id.image_xscale=6
if p2.x>x start_x+=8 else start_x-=8
}
repeat (abs(p2.y-y)/8)
{
my_id=instance_create(x,start_y,dot)
my_id.image_yscale=6
if p2.y>y start_y+=8 else start_y-=8
}
instance_create(p2.x,p2.y,cross)
}
instance_create(x,y,cross)
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=2) =====
// --- code action ---
if !instance_exists(obj_p) exit
if image_blend=c_red or other.image_blend=c_red
{
if other.image_blend=c_white gameplay.hits+=1
other.image_blend=c_red 
other.direction=point_direction(other.x,other.y,instance_nearest(x,y,obj_p).x,instance_nearest(x,y,obj_p).y)
other.speed=2
exit
}
with other instance_destroy()
instance_destroy()
repeat(32) instance_create(x-48+random(96),y-48+random(96),glim)
gameplay.blow=1 
if instance_exists(obj_p) gameplay.the_score+=100
gameplay.hits+=1
start_x=x
start_y=y
if other.player=1
{
repeat (abs(p1.x-x)/8)
{
my_id=instance_create(start_x,y,dot)
my_id.image_xscale=6
if p1.x>x start_x+=8 else start_x-=8
}
repeat (abs(p1.y-y)/8)
{
my_id=instance_create(p1.x,start_y,dot)
my_id.image_yscale=6
if p1.y>y start_y+=8 else start_y-=8
}
instance_create(p1.x,p1.y,cross)
}
else
{
repeat (abs(p2.x-x)/8)
{
my_id=instance_create(start_x,p2.y,dot)
my_id.image_xscale=6
if p2.x>x start_x+=8 else start_x-=8
}
repeat (abs(p2.y-y)/8)
{
my_id=instance_create(x,start_y,dot)
my_id.image_yscale=6
if p2.y>y start_y+=8 else start_y-=8
}
instance_create(p2.x,p2.y,cross)
}
instance_create(x,y,cross)
// --- end code ---
