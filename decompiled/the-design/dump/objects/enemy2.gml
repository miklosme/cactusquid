// object enemy2 (index 10)
// sprite: sprite5
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if !instance_exists(obj_p) {instance_destroy() exit}
speed=1
my_i=instance_nearest(x,y,obj_p)
direction=point_direction(x,y,my_i.x,my_i.y)
direction=round(direction/90)*90
alarm[0]=60
alpha=0
electro=15
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if !instance_exists(obj_p) 
{
direction=random(360)
direction=point_direction(x,y,random(640),random(480))
direction=round(direction/90)*90
alarm[0]=60
exit
}
my_i=instance_nearest(x,y,obj_p)
direction=point_direction(x,y,my_i.x,my_i.y)
direction=round(direction/90)*90
alarm[0]=60
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if alpha<1 alpha+=0.1
// --- end code ---

// ===== EVENT: collision with laser (type=4, subtype=15) =====
// --- code action ---
if !instance_exists(obj_p) exit
if image_blend=c_red exit
instance_destroy()
repeat(8) instance_create(x-32+random(64),y-32+random(64),glim)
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
if !instance_exists(obj_p) or other.image_blend=c_red exit
instance_destroy()
repeat(8) instance_create(x-32+random(64),y-32+random(64),glim)
with other instance_destroy()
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
