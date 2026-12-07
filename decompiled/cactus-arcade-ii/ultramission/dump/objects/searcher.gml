// object searcher (index 21)
// sprite: sprite22
// mask: sprite22
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.075
left=place_free(x-16,y)
right=place_free(x+16,y)
top=place_free(x,y-16)
bottom=place_free(x,y+16)
speed=0.5
if right=0 direction=270
if left=0 direction=90
if top=0 direction=180
if bottom=0 direction=0
alarm[0]=1+random(14)
active=0
reload=60
energie=7
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if place_free(x+lengthdir_x(20,direction-90),y+lengthdir_y(20,direction-90)) direction-=90 else {if !place_free(x+hspeed*15,y+vspeed*15) direction+=90}
alarm[0]=15

if instance_exists(player) {if collision_line(x,y,player.x,player.y,block,0,1)<0 active=1 else {active=0 speed=0.5}} else {active=0 speed=0.5}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(player) {
lastx=player.x
lasty=player.y
}
depth=-y*(1/16)
if active=1
{
speed=0
image_index=0
if reload>0 {if reload=55 sound_play(charge) reload-=1 if frac(reload*0.5)=0 and reload<=60 {dir=random(360) my_id=instance_create(x+8+lengthdir_x(12,dir),y+5+lengthdir_y(12,dir),spark2) my_id.direction=point_direction(my_id.x,my_id.y,x+8,y+5)} exit}
repeat (3)
{
my_id=instance_create(x+8,y+8,bigprojectile)
my_id.direction=point_direction(x+8,y+8,lastx,lasty)-10+random(20)
my_id.speed=12
my_id.image_angle=my_id.direction
my_id.image_xscale=2
}
if collector.shake<2 collector.shake=2
objSurfacer.distance=10
global.hitx=x
global.hity=y
sound_play(launch)
reload=120
}

if energie<=0
{
sound_play(explsnd)
instance_create(x+8,y+8,explosion)
repeat (16) instance_create(x,y,spark)
instance_destroy()
objSurfacer.distance=20
global.hitx=x
global.hity=y
if collector.shake<5 collector.shake=5
}
// --- end code ---
