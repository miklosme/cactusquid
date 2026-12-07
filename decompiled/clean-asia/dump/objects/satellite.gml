// object satellite (index 96)
// sprite: sprite2
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
check=0
my_i[0]=instance_create(x+0,y+0,block)
my_i[1]=instance_create(x+0,y+-192,block)
my_i[2]=instance_create(x+0,y+-96,block)
my_i[3]=instance_create(x+0,y+96,block)
my_i[4]=instance_create(x+0,y+192,block)
my_i[5]=instance_create(x+-96,y+0,block)
my_i[6]=instance_create(x+-192,y+0,block)
my_i[7]=instance_create(x+96,y+0,block)
my_i[8]=instance_create(x+192,y+0,block)
pieces=9
i=0
repeat pieces
{
my_i[i].target=id
my_i[i].image_blend=c_lime
my_i[i].my_color=c_lime
i+=1
}
my_dir=0
start=0
image_blend=c_yellow
alarm[0]=600
target_x=random(640)
target_y=random(480)
alarm[1]=200
dir=0
shoot=0
reload=0
image_speed=0.2
col_dir=0
h=0
global.enemy6="DIVISINAL/SATELLITE"
global.enemy6_time=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
my_id=instance_create(x,y,pblow)
my_id.image_blend=image_blend
my_id=instance_create(x,y,pripple)
my_id.my_color=c_lime
my_id=instance_create(x,y,screen_shake)
my_id.shake_minus=0.5
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
dir=0 shoot=1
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
global.enemy6_time+=1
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
if image_xscale>0 image_xscale-=0.025 else instance_destroy()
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
my_color=make_color_hsv(h,255,255)
if h<255 h+=1 else h=0
if shoot=1 
{
sound_play(cshoot)
reload=3
big_dir=0
dir=random(45)
repeat 8
{
my_id=instance_create(x,y,preheart_shot)
my_id.direction=dir
my_id.target=id
dir+=360/8
}
sound_play(expand)
shoot=0 alarm[1]=500
}
// --- end code ---
