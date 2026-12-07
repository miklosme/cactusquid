// object boss5_lvl3 (index 183)
// sprite: skl1
// mask: -1
// parent: boss
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
my_id=instance_create(x+-252,y+-96,175) my_id.master=id my_id.my_x=my_id.x-x my_id.my_y=my_id.y-y+8 my_id.sprite_index=206
my_id=instance_create(x+-84,y-4,169) my_id.master=id my_id.my_x=my_id.x-x my_id.my_y=my_id.y-y+8
my_id.maxreload=600
my_id.reload=600
my_id=instance_create(x+68,y+72,171) my_id.master=id my_id.my_x=my_id.x-x my_id.my_y=my_id.y-y+8
my_id.maxreload=600
my_id.reload=400
my_id=instance_create(x+-220,y+60,173) my_id.master=id my_id.my_x=my_id.x-x my_id.my_y=my_id.y-y+8
my_id.maxreload=450
my_id.reload=300
my_id=instance_create(x+-108,y+100,170) my_id.master=id my_id.my_x=my_id.x-x my_id.my_y=my_id.y-y+8
my_id.maxreload=550
my_id.reload=200
my_id=instance_create(x+-12,y+132,166) my_id.master=id my_id.my_x=my_id.x-x my_id.my_y=my_id.y-y+8
my_id.maxreload=500
my_id.reload=500
my_id=instance_create(x+-208,y+164,168) my_id.master=id my_id.my_x=my_id.x-x my_id.my_y=my_id.y-y+8
my_id.maxreload=600
my_id.reload=100
my_y=y
jreload=0
alpha=0
ready=0
hurt_spr=sk1_wspr
reload=0
reload2=0
my_dir=0
name='"HEAVY UNIT \#5"'
player_create.on=1
player_create.my_dir=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if x>580 hspeed=-2 else {ready=1 if hspeed<0 hspeed+=0.05 else hspeed=0}
if reload>0 reload-=1 else reload=400
if instance_exists(bturret) {energie=130 reload=400}
if reload<200
{
if reload2>0 reload2-=1 else
{
reload2=5
sound_play(weirdshoot)
add=-45
repeat (8)
{
my_id=instance_create(x+lengthdir_x(16,my_dir+add),y+lengthdir_y(16,my_dir+add),abbullet)
my_id.direction=my_dir+add
my_id.speed=6
add+=45
}
my_dir+=10
}
}

if energie<=0
{
global.completed=1
with player_obj alarm[2]=300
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
sound_play(hitground)
sound_play(playerdie)
repeat (8) {my_id=instance_create(x-16+random(32),y-12+random(24),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (16)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=8+random(6)
}
player_create.shake=12
dir=0
repeat (12)
{
my_id=instance_create(x-8,y,smoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
instance_destroy()
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if instance_exists(bturret) {alpha=0 energie=130 reload=400}
image_blend=merge_color(c_white,background_color,0.2)
draw_sprite_snap()
if jreload>0 jreload-=1 else {if round(random(100))=0 {y-=4 jreload=4} else y=my_y}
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
