// object mpturret (index 169)
// sprite: turret_mpspr
// mask: -1
// parent: bturret
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
energie=30
reload=300
maxreload=300
hurt=0
hurt_spr=hurt_mpspr
reload2=0
master=-1032
alpha=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(master) {if master.ready=0 exit}
if reload>0 reload-=1 else {reload=maxreload}
if reload=100
{
sound_play(spaceshort)
my_id=instance_create(x-4,y-40,homingshot)
my_id.direction=135
my_id.speed=4
}
if reload=75
{
repeat (6)
{
my_id=instance_create(x,y,coin)
my_id.speed=2+random(4)
my_id.direction=random(360)
}
instance_create(x,y,pickuprocket)
sound_play(spaceshort)
my_id=instance_create(x-16,y-28,homingshot)
my_id.direction=135
my_id.speed=4
}
if reload=50
{
sound_play(spaceshort)
my_id=instance_create(x-28,y-16,homingshot)
my_id.direction=135
my_id.speed=4
}
if reload=25
{
sound_play(spaceshort)
my_id=instance_create(x-40,y-11,homingshot)
my_id.direction=135
my_id.speed=4
}
if energie<=0
{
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
if instance_exists(master)
{
x=master.x+my_x
y=master.y+my_y
}
if master.ready=0 {alpha=0 energie=30}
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
