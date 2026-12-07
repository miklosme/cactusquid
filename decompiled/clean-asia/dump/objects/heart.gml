// object heart (index 6)
// sprite: sprite2
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_i[0]=instance_create(x,y-24,block)
my_i[1]=instance_create(x,y+24,block)
my_i[2]=instance_create(x,y+72,block)
my_i[3]=instance_create(x-48,y-72,block)
my_i[4]=instance_create(x-48,y-24,block)
my_i[5]=instance_create(x-48,y+24,block)
my_i[6]=instance_create(x-96,y-24,block)
my_i[7]=instance_create(x+48,y-72,block)
my_i[8]=instance_create(x+48,y-24,block)
my_i[9]=instance_create(x+48,y+24,block)
my_i[10]=instance_create(x+96,y-24,block)
i=0
repeat 11
{
my_i[i].target=id
my_i[i].image_blend=c_red
my_i[i].my_color=c_red
i+=1
}
pieces=11
my_dir=0
start=0
alarm[0]=600
target_x=random(640)
target_y=random(480)
alarm[1]=200
image_speed=0.2
image_blend=c_red
global.enemy2="ABOMINAL/HEART"
global.enemy2_time=0
check=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
my_id=instance_create(x,y,pblow)
my_id.image_blend=image_blend
my_id=instance_create(x,y,pripple)
my_id.my_color=c_aqua
my_id=instance_create(x,y,screen_shake)
my_id.shake_minus=0.5
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
dir=0
repeat 18
{
my_id=instance_create(x,y,heart_shot)
my_id.direction=dir
my_id.target=id
dir+=360/18
}
alarm[1]=300
sound_play(expand)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
target_x=100+random(440)
target_y=80+random(320)
alarm[0]=120
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if check=1 {check=0 check_glass()}
global.enemy2_time+=1
if start=0 exit
my_dir+=1
i=0
dead=0
repeat pieces
{
if instance_exists(my_i[i])
{
my_i[i].x=x+lengthdir_x(my_i[i].dist,my_i[i].dir+my_dir)
my_i[i].y=y+lengthdir_y(my_i[i].dist,my_i[i].dir+my_dir)
my_i[i].image_angle=my_dir
}
else dead+=1
i+=1
}
if dead=pieces 
{
if image_xscale>0 image_xscale-=0.05 else instance_destroy()
image_yscale=image_xscale
}
motion_add(point_direction(x,y,target_x,target_y),0.05)
if speed>2 speed=2
if point_distance(x,y,target_x,target_y)<2
{
target_x=100+random(440)
target_y=80+random(320)
alarm[0]=120
}
// --- end code ---
