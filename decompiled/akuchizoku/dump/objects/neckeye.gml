// object neckeye (index 94)
// sprite: eyeseg_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
image_speed=0
image_index=4
my_angle=180
stretch=0
reload=100
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if neckboss.energie<=0
{
player_create.shake=24
repeat (16)
{
my_id=instance_create(x,y,blood_spark)
my_id.direction=random(360)
my_id.speed=8+random(6)
}
dir=0
sound_play(explode2)
repeat (16)
{
my_id=instance_create(x,y,coin)
my_id.speed=2+random(4)
my_id.direction=random(360)
}
repeat (12)
{
my_id=instance_create(x,y,redsmoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
instance_create(x,y,blood_splat)
instance_destroy()
}

if target.stretch=0
{
if stretch>0 stretch-=0.05 else stretch=0
}
if target.stretch=1
{
if stretch<1 stretch+=0.05 else stretch=1
}
x=target.x+lengthdir_x(40*stretch,angle*neckboss.amount*target.stretch)
y=target.y+lengthdir_y(40*stretch,angle*neckboss.amount*target.stretch)
image_index=(round(my_angle)/45)*stretch
my_angle=120*(neckboss.amount*0.5)
if stretch=1
{
if reload>0 reload-=1 else reload=80
if reload<35 and frac(reload*0.25)=0
{
sound_play(puke)
my_id=instance_create(x+lengthdir_x(16,my_angle),y+lengthdir_y(16,my_angle),blood_shot)
my_id.direction=my_angle
my_id.speed=6
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
