// object squarelv1 (index 80)
// sprite: skl1
// mask: -1
// parent: boss
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
i=0
y=240
x=900
my_x=-56
length=-112
repeat (9)
{
my_id=instance_create(x,y,square_piece)
my_id.my_x=my_x
my_id.length=length
my_id.master=id
length+=112
if i<2 i+=1 else {i=0 my_x+=56 length=-112}
}
length=0
dir=0
my_dir=0
energie=60
reload=100
image_xscale=4
image_yscale=4
image_speed=0.5
length2=0
lengthon=0
target=360
alpha=0
hurt_spr=sk1_wspr
name='"GUARDIAN \#2"'
player_create.on=1
ready=0
player_create.my_dir=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
global.master=id
global.check=0

with square_piece
{
if master=global.master
{
global.check+=1
x=master.x+(my_x*(lengthdir_x(master.length2,master.dir*0.5)))+lengthdir_x(length*master.length,master.dir)
y=master.y-(my_x*2*(lengthdir_x(master.length2,master.dir*0.5)))+lengthdir_y(length*master.length,master.dir)
image_index=round(master.dir/10)
master.energie=60
if master.x>400 energie=30
}
}



if global.check=0 
{
if energie<=0 
{
if sprite_index=skl1 
{
repeat (16)
{
my_id=instance_create(x,y,coin)
my_id.speed=2+random(4)
my_id.direction=random(360)
}
repeat (4) 
{
my_id=instance_create(x,y,pickuprocket)
my_id.speed=1+random(1)
my_id.direction=random(360)
}
player_create.shake=16
repeat (12)
{
my_id=instance_create(x,y,crazysmoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
sound_play(weirdsplode)
image_index=0 
sprite_index=skl1die 
image_speed=0.5 
motion_add(20,5)
instance_create(980,176,boss1_lvl3)
} 
if x<-100 instance_destroy()
my_id=instance_create(x-16+random(32),y-16+random(32),crazysmoke) 
my_id.vspeed=-random(3) 
gravity_direction=210 
gravity=0.2 
if y>420 {vspeed=-abs(vspeed) sound_play(launch)}
exit
} 
if reload=0 
{
repeat (24)
{
my_id=instance_create(x-16+random(32),y-16+random(32),abbullet) 
my_id.direction=point_direction(x,y,my_id.x,my_id.y) 
my_id.speed=2+point_distance(x,y,my_id.x,my_id.y)*0.05
}
}
}

my_dir+=4
y+=lengthdir_x(1,my_dir)
if x>400 {x-=2 energie=30 exit}
ready=1
if length<1 {if length=0 sound_play(expand) length+=0.01} else {if lengthon=1 and dir>target {if length2<1 length2+=0.01 else {if dir<target*1.45 dir+=1 else {lengthon=0 dir-=720 target+=target*0.768}}} else {if length2>0 length2-=0.01 else {lengthon=1 dir+=1}}}
if reload>0 reload-=1 else 
{
sound_play(weirdshoot)
reload=160
with square_piece
{
if master=global.master
{
dir=190
repeat (2)
{
my_id=instance_create(x,y,abbullet)
my_id.direction=dir
my_id.speed=1.5
dir-=30
}
}
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
with square_piece
{
master.alpha=0
}
image_blend=merge_color(c_white,background_color,0.2)
draw_sprite_snap()
if alpha>0
{
image_alpha=alpha
alpha-=0.25
sprite=sprite_index
sprite_index=hurt_spr
draw_sprite_snap()
sprite_index=sprite
image_alpha=1
}
// --- end code ---
