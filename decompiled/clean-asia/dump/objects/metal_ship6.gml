// object metal_ship6 (index 29)
// sprite: sprite2
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
check=0
my_i[0]=instance_create(x+12,y+-60,sblock)
instance_create(x+12,y-60,grenader)
my_i[1]=instance_create(x+-12,y+-60,sblock)
instance_create(x-12,y-60,grenader)
my_i[2]=instance_create(x+-12,y+-36,sblock)
my_i[3]=instance_create(x+12,y+-36,sblock)
my_i[4]=instance_create(x+12,y+-12,sblock)
my_i[5]=instance_create(x+-12,y+-12,sblock)
my_i[6]=instance_create(x+-12,y+12,sblock)
my_i[7]=instance_create(x+12,y+12,sblock)
my_i[8]=instance_create(x+12,y+36,sblock)
my_i[9]=instance_create(x+-12,y+36,sblock)
my_i[10]=instance_create(x+-12,y+60,sblock)
my_i[11]=instance_create(x+12,y+60,sblock)
my_i[12]=instance_create(x+12,y+84,sblock)
my_i[13]=instance_create(x+-12,y+84,sblock)
my_i[14]=instance_create(x+-12,y+108,sblock)
my_i[15]=instance_create(x+12,y+108,sblock)
my_i[16]=instance_create(x+36,y+60,sblock)
my_i[17]=instance_create(x+60,y+60,sblock)
my_i[18]=instance_create(x+-36,y+60,sblock)
my_i[19]=instance_create(x+-60,y+60,sblock)
my_i[20]=instance_create(x+-60,y+-84,sblock)
my_i[21]=instance_create(x+-60,y+-36,sblock)
my_i[22]=instance_create(x+-60,y+-60,sblock)
my_i[23]=instance_create(x+-84,y+-60,sblock)
my_i[24]=instance_create(x+-84,y+-84,sblock)
my_i[25]=instance_create(x+-84,y+-108,sblock)
my_i[26]=instance_create(x+-84,y+-132,sblock)
my_i[27]=instance_create(x+-84,y+-156,sblock)
my_i[28]=instance_create(x+-60,y+-132,sblock)
my_i[29]=instance_create(x+-60,y+-108,sblock)
my_i[30]=instance_create(x+-108,y+-132,sblock)
my_i[31]=instance_create(x+-132,y+-132,sblock)
my_i[32]=instance_create(x+-156,y+-132,sblock)
my_i[33]=instance_create(x+-180,y+-132,sblock)
my_i[34]=instance_create(x+-156,y+-108,sblock)
my_i[35]=instance_create(x+-132,y+-108,sblock)
my_i[36]=instance_create(x+-108,y+-108,sblock)
my_i[37]=instance_create(x+-108,y+-84,sblock)
my_i[38]=instance_create(x+-132,y+-84,sblock)
my_i[39]=instance_create(x+-156,y+-84,sblock)
my_i[40]=instance_create(x+60,y+-36,sblock)
my_i[41]=instance_create(x+60,y+-60,sblock)
my_i[42]=instance_create(x+84,y+-84,sblock)
my_i[43]=instance_create(x+60,y+-84,sblock)
my_i[44]=instance_create(x+60,y+-108,sblock)
my_i[45]=instance_create(x+60,y+-132,sblock)
my_i[46]=instance_create(x+84,y+-132,sblock)
my_i[47]=instance_create(x+84,y+-108,sblock)
my_i[48]=instance_create(x+84,y+-156,sblock)
my_i[49]=instance_create(x+108,y+-132,sblock)
my_i[50]=instance_create(x+108,y+-108,sblock)
my_i[51]=instance_create(x+108,y+-84,sblock)
my_i[52]=instance_create(x+84,y+-60,sblock)
my_i[53]=instance_create(x+132,y+-84,sblock)
my_i[54]=instance_create(x+132,y+-108,sblock)
my_i[55]=instance_create(x+132,y+-132,sblock)
my_i[56]=instance_create(x+156,y+-132,sblock)
my_i[57]=instance_create(x+156,y+-84,sblock)
my_i[58]=instance_create(x+156,y+-108,sblock)
my_i[59]=instance_create(x+180,y+-132,sblock)
my_i[60]=instance_create(x+-84,y+60,sblock)
my_i[61]=instance_create(x+84,y+60,sblock)
instance_create(x-12,y+120,enemy_shotgun)
instance_create(x+12,y+120,enemy_shotgun)
instance_create(x+130,y-84,enemy_gun)
instance_create(x+156,y-84,enemy_gun)
instance_create(x+112,y-84,enemy_gun)
instance_create(x-130,y-84,enemy_gun)
instance_create(x-156,y-84,enemy_gun)
instance_create(x-112,y-84,enemy_gun)
with enemy_gun image_blend=c_yellow
pieces=62
i=0
repeat pieces
{
my_i[i].target=id
my_i[i].image_blend=c_silver
my_i[i].my_color=c_silver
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
f_reload=150
s_dir=270
global.enemy6="MECHANICAL/WAR PLANE"
global.enemy6_time=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
my_id=instance_create(x,y,pblow)
my_id.image_blend=c_blue
my_id=instance_create(x,y,pripple)
my_id.my_color=c_blue
my_id=instance_create(x,y,screen_shake)
my_id.shake_minus=0.2
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
shots=0 shoot=1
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
if my_dir<-hspeed*5 my_dir+=0.1
if my_dir>-hspeed*5 my_dir-=0.1
i=0
dead=0
if !instance_exists(egun)
{
if f_reload>0 f_reload-=1 else 
{
if s_dir=-90
{
sound_play(big_shoot)
repeat (48)
{
my_id=instance_create(x,y,grenade_shot)
my_id.direction=s_dir
my_id.speed=4
s_dir+=360/48
f_reload=45
}
s_dir-=360
repeat (18)
{
my_id=instance_create(x,y,grenade_shot)
my_id.direction=s_dir
my_id.speed=3
s_dir+=360/18
f_reload=45
}
}
else
{
sound_play(enemy_shoot)
my_id=instance_create(x,y,grenade_shot)
my_id.direction=s_dir
my_id.speed=3
my_id=instance_create(x,y,grenade_shot)
my_id.direction=s_dir-60
my_id.speed=3
my_id=instance_create(x,y,grenade_shot)
my_id.direction=s_dir-120
my_id.speed=3
my_id=instance_create(x,y,grenade_shot)
my_id.direction=s_dir-180
my_id.speed=3
my_id=instance_create(x,y,grenade_shot)
my_id.direction=s_dir-240
my_id.speed=3
my_id=instance_create(x,y,grenade_shot)
my_id.direction=s_dir-300
my_id.speed=3
s_dir-=10
if s_dir>-90 f_reload=5 else f_reload=45
}
}
}
repeat pieces
{
if !instance_exists(my_i[i]) dead+=1 else
{
my_i[i].x=x+lengthdir_x(my_i[i].dist,my_i[i].dir+my_dir)
my_i[i].y=y+lengthdir_y(my_i[i].dist,my_i[i].dir+my_dir)
my_i[i].image_angle=my_dir
}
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
// --- end code ---
