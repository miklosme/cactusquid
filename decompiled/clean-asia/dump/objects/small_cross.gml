// object small_cross (index 18)
// sprite: sprite2
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
check=0
my_i[0]=instance_create(x,y,sblock)
my_i[1]=instance_create(x-24,y,sblock)
my_i[2]=instance_create(x+24,y,sblock)
my_i[3]=instance_create(x,y-24,sblock)
my_i[4]=instance_create(x,y+24,sblock)
i=0
repeat 5
{
my_i[i].target=id
my_i[i].image_blend=c_fuchsia
my_i[i].my_color=c_fuchsia
i+=1
}
pieces=5
my_dir=0
start=0
image_blend=c_fuchsia
alarm[0]=600
target_x=random(640)
target_y=random(480)
alarm[1]=200
dir=0
shoot=0
reload=0
image_speed=0.2
global.enemy3="MINIMAL/CROSS"
enemy3_time=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
my_id=instance_create(x,y,pblow)
my_id.image_blend=c_blue
my_id=instance_create(x,y,pripple)
my_id.my_color=c_blue
instance_create(x,y,screen_shake)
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
enemy3_time+=1
global.enemy3_time=enemy3_time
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
if reload>0 reload-=1
if shoot=1 and reload=0
{
sound_play(cshoot)
reload=15
if instance_exists(player) dir=point_direction(x,y,player.x,player.y) else dir=direction
my_id=instance_create(x+lengthdir_x(16,dir),y+lengthdir_y(16,dir),cross_shot)
my_id.depth=-1
if instance_exists(player) my_id.direction=point_direction(x,y,player.x,player.y) else my_id.direction=direction
shots+=1 if shots>10 {shoot=0 alarm[1]=120}
}
// --- end code ---
