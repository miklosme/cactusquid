// object mcrawler (index 50)
// sprite: mcrawler_spr
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.5
image_xscale=4
image_yscale=4
target_x=380
fired=0
energie=6
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if sprite_index=dead_mcrawler {if x<-100 instance_destroy() if round(random(2))=0 {my_id=instance_create(x-4,y,smoke) my_id.vspeed=-2-random(4) my_id.hspeed=-4} exit}

if energie<=0
{
repeat (6)
{
my_id=instance_create(x,y,coin)
my_id.speed=2+random(4)
my_id.direction=70+random(40)
}
repeat (8)
{
my_id=instance_create(x,y,pickuprocket)
my_id.speed=2+random(2)
my_id.direction=70+random(40)
}
repeat (2)
{
my_id=instance_create(x,y,pickuprocket)
my_id.speed=2+random(2)
my_id.direction=random(360)
}
sound_play(expell)
sprite_index=dead_mcrawler
image_index=0
image_speed=0.2
hspeed=-4
dir=random(360)
repeat (8)
{
my_id=instance_create(x,y+24,blood_spark)
my_id.direction=random(360)
my_id.speed=4+random(6)
}
repeat (5)
{
my_id=instance_create(x,y+24,redsmoke)
my_id.direction=dir
my_id.speed=2
my_id.hspeed-=4
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/5
}
}

if x<target_x and fired=0
{
x+=1
}
else
{
if hspeed>-4 hspeed-=0.05 else image_index=0
image_speed=(hspeed+4)*0.125
if fired=0
{
start_speed=2
sound_play(expell2)
repeat (3)
{
my_id=instance_create(x-4,y,blood_missile)
my_id.vspeed=-start_speed
my_id.hspeed=-1
my_id.gravity=0.05
if instance_exists(player_obj) my_id.target=player_obj else my_id.target=-1000
start_speed+=0.5
}
fired=1
}
if x<-100 instance_destroy()
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
