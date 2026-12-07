// object circlelv1 (index 75)
// sprite: skl1
// mask: -1
// parent: boss
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
i=0
y=240
x=900
repeat (4)
{
my_id=instance_create(x,y,skull)
my_id.dir=i*90
my_id.master=id
my_id.length=100
my_id.h=(i+1)*(255/6)
i+=1
}
length=0
dir=0
my_dir=0
energie=60
reload=100
image_xscale=4
image_yscale=4
image_speed=0.5
alpha=0
hurt_spr=sk1_wspr
name='"GUARDIAN \#1"'
player_create.on=1
ready=0
player_create.my_dir=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
global.master=id
global.check=0

with skull
{
if master=global.master
{
global.check+=1
x=master.x+lengthdir_x(length*master.length,master.dir+dir)
y=master.y+lengthdir_y(length*master.length,master.dir+dir)
master.energie=35
if master.x>400 energie=25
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
} 
if x<-100 {instance_destroy() instance_create(900,240,squarelv1)}
my_id=instance_create(x-16+random(32),y-16+random(32),crazysmoke) 
my_id.vspeed=-random(3) 
gravity_direction=210 
gravity=0.2 
if y>420 {vspeed=-abs(vspeed) sound_play(launch)}
exit
} 
if reload=0 
{
my_id=instance_create(x-16+random(32),y-16+random(32),abbullet) 
my_id.direction=point_direction(x,y,my_id.x,my_id.y) 
my_id.speed=0.75 
with my_id 
{
if instance_exists(player) motion_add(point_direction(x,y,player.x,player.y),2.25) else motion_add(direction,2.25)
}
}
}

my_dir+=4
y+=lengthdir_x(1,my_dir)
if x>400 {x-=2 energie=25  exit}
ready=1
if length<1 {if length=0 {sound_play(expand) with skull {if master=global.master {sprite_index=headgrow image_speed=0.25}}} length+=0.01} else dir+=1
if reload>0 reload-=1 else 
{
sound_play(weirdshoot)
reload=15
with skull
{
if master=global.master and length>0 and energie>0
{
my_id=instance_create(x,y,abbullet)
my_id.direction=point_direction(master.x,master.y,x,y)
my_id.speed=3
my_id.hspeed=-abs(my_id.hspeed)
my_id.gravity_direction=180
my_id.gravity=0.05
my_id.friction=0.025
}
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
with skull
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
