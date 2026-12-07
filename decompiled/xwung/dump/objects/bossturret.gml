// object bossturret (index 15)
// sprite: sprite8
// mask: -1
// parent: bosspiece
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
energie=8
amount=0
restart=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if restart=0 sound_play(sound0)
if restart=0 
{
gameplay.combo+=1
gameplay.combotime=60
gameplay.my_score+=100
if gameplay.scoreshake<10 gameplay.scoreshake=10 
}
number=3+round(random(5))
dir=random(360)
repeat (number)
{
my_id=instance_create(x,y,expl)
my_id.direction=dir
my_id.speed=4+random(12)
dir+=360/number
}
if restart=0 
{
my_id=instance_create(x,y,numberdraw)
my_id.number=gameplay.combo
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(boss) vspeed=boss.vspeed
image_blend=merge_color(make_color_hsv(120,75,180+random(55)),c_white,amount)
if amount>0 amount-=0.05
if reload>0 reload-=1 else reload=240

if image_index=0
{
if reload<60 image_angle+=turn
if reload<80 and frac(reload*0.025)=0
{
dir=-15 
repeat (5)
{
my_id=instance_create(x+lengthdir_x(28,image_angle+dir),y+lengthdir_y(28,image_angle+dir),enemybullet)
my_id.direction=image_angle+dir
dir+=7.5
}
}
}

if image_index=1
{
if reload<90
{
image_angle+=turn
if frac(reload*0.1)=0
{
my_id=instance_create(x+lengthdir_x(36,image_angle),y+lengthdir_y(36,image_angle),enemybullet)
my_id.direction=image_angle
my_id.sprite_index=sprite11
my_id.image_angle=image_angle
}
}
}

if image_index=2
{
if reload=0
{
dir=-30 
repeat (3)
{
my_id=instance_create(x+lengthdir_x(36,image_angle+dir),y+lengthdir_y(36,image_angle+dir),rocket)
my_id.direction=image_angle+dir
my_id.image_angle=image_angle+dir
dir+=30
}
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if draw=1 
{
draw_sprite_ext(sprite_index,image_index*2+1,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
if instance_exists(twin)
{
with twin 
{
draw_sprite_ext(sprite_index,image_index*2+1,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
}
}

draw_sprite_ext(sprite_index,image_index*2,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
if instance_exists(twin)
{
with twin 
{
draw_sprite_ext(sprite_index,image_index*2,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
}
}
}
else
{
if !instance_exists(twin)
{
draw_sprite_ext(sprite_index,image_index*2+1,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
draw_sprite_ext(sprite_index,image_index*2,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
}
}
// --- end code ---
