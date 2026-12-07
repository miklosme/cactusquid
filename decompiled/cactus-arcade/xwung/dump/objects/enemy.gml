// object enemy (index 2)
// sprite: sprite2
// mask: -1
// parent: lethal
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_x=random(640)
my_y=random(480)
nodebris=0
image_speed=0
if round(random(50))=1 image_index=1
if gameplay.level>2 and round(random(4))=1  
{
my_id=instance_create(x,y,bossturret)
my_id.image_index=floor(random(2))
my_id.reload=240
my_id.image_angle=image_angle
my_id.twin=-1000
my_id.draw=0
my_id.turn=0
}
else my_id=99999999999999
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if nodebris=0
{
sound_play(sound0)
gameplay.combo+=1
gameplay.combotime=60
gameplay.my_score+=100
if gameplay.scoreshake<10 gameplay.scoreshake=10 
number=3+round(random(5))
dir=random(360)
repeat (number)
{
my_id=instance_create(x,y,expl)
my_id.direction=dir
my_id.speed=4+random(12)
dir+=360/number
}
my_id=instance_create(x,y,numberdraw)
my_id.number=gameplay.combo
if image_index=1 instance_create(x,y,bonus)
}
dir=image_angle+45
repeat (4)
{
my_id=instance_create(x+lengthdir_x(11,dir),y+lengthdir_y(11,dir),debris)
my_id.direction=dir
my_id.speed=4
my_id.image_angle=image_angle
dir+=90
}
repeat (8+random(5))
{
my_id=instance_create(x-20+random(40),y-20+random(40),blip)
my_id.image_speed=0.3+random(0.7)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(8)
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
motion_add(point_direction(x,y,my_x,my_y),0.1)
if point_distance(x,y,my_x,my_y)<40 {random_set_seed(x) my_x=random(640) my_y=random(480) randomize()}
if speed>1 speed=1
image_angle=direction
image_blend=make_color_hsv(120,150,100+random(55))
if instance_exists(my_id)
{
my_id.x=x
my_id.y=y
my_id.image_angle=image_angle
}
// --- end code ---
