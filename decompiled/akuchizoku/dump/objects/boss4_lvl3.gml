// object boss4_lvl3 (index 182)
// sprite: skl1
// mask: -1
// parent: boss
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
my_id=instance_create(x+-352,y+-104,175) my_id.master=id my_id.my_x=my_id.x-x my_id.my_y=my_id.y-y my_id.sprite_index=203
my_id=instance_create(x+-204,y+144,166) my_id.master=id my_id.my_x=my_id.x-x my_id.my_y=my_id.y-y
my_id.maxreload=750
my_id.reload=700
my_id=instance_create(x+-212,y+-52,168) my_id.master=id my_id.my_x=my_id.x-x my_id.my_y=my_id.y-y
my_id.maxreload=750
my_id.reload=600
my_id=instance_create(x+-384,y+-12,173) my_id.master=id my_id.my_x=my_id.x-x my_id.my_y=my_id.y-y
my_id.maxreload=750
my_id.reload=450
my_id=instance_create(x+-344,y+80,170) my_id.master=id my_id.my_x=my_id.x-x my_id.my_y=my_id.y-y
my_id.maxreload=750
my_id.reload=300
my_id=instance_create(x+-72,y+96,169) my_id.master=id my_id.my_x=my_id.x-x my_id.my_y=my_id.y-y
my_id.maxreload=750
my_id.reload=200
my_id=instance_create(x+-244,y+56,172) my_id.master=id my_id.my_x=my_id.x-x my_id.my_y=my_id.y-y
my_id.maxreload=750
my_id.reload=100
my_id=instance_create(x+-172,y+12,168) my_id.master=id my_id.my_x=my_id.x-x my_id.my_y=my_id.y-y
my_id.maxreload=750
my_id.reload=25
my_y=y
jreload=0
alpha=0
ready=0
reload=0
reload2=0
my_dir=0
hurt_spr=sk1_wspr
name='"HEAVY UNIT \#4"'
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
i=1
add=0
repeat (8)
{
my_id=instance_create(x+lengthdir_x(16,my_dir+add),y+lengthdir_y(16,my_dir+add),abbullet)
my_id.direction=my_dir*i
my_id.speed=6
add+=90
i+=1
}
my_dir+=4
}
}

if energie<=0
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
instance_create(1400,224,boss5_lvl3)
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
