// object squares_big (index 95)
// sprite: sprite2
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
check=0
my_i[0]=instance_create(x+-12,y+-12,sblock)
my_i[1]=instance_create(x+-12,y+12,sblock)
my_i[2]=instance_create(x+12,y+-12,sblock)
my_i[3]=instance_create(x+12,y+12,sblock)
my_i[4]=instance_create(x+60,y+-60,sblock)
my_i[5]=instance_create(x+60,y+-84,sblock)
my_i[6]=instance_create(x+84,y+-84,sblock)
my_i[7]=instance_create(x+84,y+-60,sblock)
my_i[8]=instance_create(x+12,y+-60,sblock)
my_i[9]=instance_create(x+12,y+-84,sblock)
my_i[10]=instance_create(x+-12,y+-84,sblock)
my_i[11]=instance_create(x+-12,y+-60,sblock)
my_i[12]=instance_create(x+-60,y+-60,sblock)
my_i[13]=instance_create(x+-60,y+-84,sblock)
my_i[14]=instance_create(x+-84,y+-84,sblock)
my_i[15]=instance_create(x+-84,y+-60,sblock)
my_i[16]=instance_create(x+60,y+60,sblock)
my_i[17]=instance_create(x+60,y+84,sblock)
my_i[18]=instance_create(x+84,y+60,sblock)
my_i[19]=instance_create(x+84,y+84,sblock)
my_i[20]=instance_create(x+12,y+60,sblock)
my_i[21]=instance_create(x+-12,y+60,sblock)
my_i[22]=instance_create(x+-12,y+84,sblock)
my_i[23]=instance_create(x+12,y+84,sblock)
my_i[24]=instance_create(x+-84,y+60,sblock)
my_i[25]=instance_create(x+-60,y+60,sblock)
my_i[26]=instance_create(x+-60,y+84,sblock)
my_i[27]=instance_create(x+-84,y+84,sblock)
my_i[28]=instance_create(x+60,y+-12,sblock)
my_i[29]=instance_create(x+84,y+-12,sblock)
my_i[30]=instance_create(x+-60,y+-12,sblock)
my_i[31]=instance_create(x+-84,y+-12,sblock)
my_i[32]=instance_create(x+60,y+12,sblock)
my_i[33]=instance_create(x+84,y+12,sblock)
my_i[34]=instance_create(x+-60,y+12,sblock)
my_i[35]=instance_create(x+-84,y+12,sblock)
pieces=36
i=0
repeat pieces
{
my_i[i].target=id
my_i[i].image_blend=c_white
my_i[i].my_color=c_white
i+=1
}
my_dir=0
start=0
image_blend=c_red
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
global.enemy5="RADICAL/CUBE"
global.enemy5_time=0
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
global.enemy5_time+=1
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
if reload>0 reload-=1
if shoot=1 and reload=0
{
sound_play(cshoot)
reload=3
big_dir=0
repeat(4)
{
my_id=instance_create(x+lengthdir_x(12,my_dir+big_dir),y+lengthdir_y(12,my_dir+big_dir),cross_shot)
my_id.direction=big_dir+my_dir
my_id.image_blend=my_color
my_id=instance_create(x+lengthdir_x(12,my_dir+big_dir)+lengthdir_x(12,my_dir+big_dir-90),y+lengthdir_y(12,my_dir+big_dir)+lengthdir_y(12,my_dir+big_dir-90),cross_shot)
my_id.direction=big_dir+my_dir
my_id.image_blend=my_color
my_id=instance_create(x+lengthdir_x(12,my_dir+big_dir)+lengthdir_x(12,my_dir+big_dir+90),y+lengthdir_y(12,my_dir+big_dir)+lengthdir_y(12,my_dir+big_dir+90),cross_shot)
my_id.direction=big_dir+my_dir
my_id.image_blend=my_color
big_dir+=90
}

if dir<360 dir+=10 else {shoot=0 alarm[1]=200}
}
// --- end code ---
