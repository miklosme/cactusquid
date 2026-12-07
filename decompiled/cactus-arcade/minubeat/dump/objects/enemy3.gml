// object enemy3 (index 12)
// sprite: sprite15
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
energie=20
draw_x=0
draw_y=0
reload=200
dir=0
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if energie<=0 and gameplay.alarm[0]>37
{
repeat (32)
{
my_id=instance_create(x-sprite_width*0.5+random(sprite_width),y-sprite_height*0.5+random(sprite_height),explosion)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(4)
}
sound_play(pow)
instance_destroy()
}
if y<my_y {vspeed=4 exit}
if vspeed>0 
{
vspeed-=0.1
my_id=instance_create(x-52,y+50,explosion)
my_id.direction=235-5+random(10)
my_id.speed=1+vspeed
my_id.sprite_index=exp1
my_id.vspeed+=vspeed
my_id=instance_create(x+52,y+50,explosion)
my_id.direction=305-5+random(10)
my_id.speed=1+vspeed
my_id.sprite_index=exp1
my_id.vspeed+=vspeed
}
else vspeed=0
if reload>0 reload-=1 else {if gameplay.alarm[0]=1 reload=200}
if reload<120 and gameplay.alarm[0]=1
{
dir=0
repeat (16)
{
my_id=instance_create(x+lengthdir_x(12,dir),y+lengthdir_y(12,dir),fricbullet)
my_id.direction=dir
my_id.speed=6
dir+=22.5
}
sound_play(cymbal)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_x+=-0.1+random(0.2)
draw_y+=-0.1+random(0.2)
if round(random(20))=2 draw_x=0
if round(random(20))=2 draw_y=0
draw_sprite_ext(sprite_index,global.inverted,x+draw_x,y+draw_y,image_xscale,image_yscale,image_angle-0.1+random(0.2),image_blend,image_alpha)
// --- end code ---
