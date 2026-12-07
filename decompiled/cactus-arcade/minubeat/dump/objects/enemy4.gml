// object enemy4 (index 13)
// sprite: sprite18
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
if x>320 {if x>480 {hspeed=-4 exit}}
if x<320 {if x<160 {hspeed=4 exit}}
if hspeed>0.25 hspeed-=0.25 else {if hspeed<-0.25 hspeed+=0.25 else hspeed=0}
if reload>0 reload-=1 else {if gameplay.alarm[0]=1 reload=200}
if reload<120 and gameplay.alarm[0]=1
{
if gameplay.step=1 or gameplay.step=3
{
dir=0
start_speed=5
repeat (4)
{
my_id=instance_create(x+lengthdir_x(12,180),y+lengthdir_y(12,180),fricbullet)
my_id.direction=180
my_id.speed=start_speed
my_id.target=1
my_id=instance_create(x+lengthdir_x(12,0),y+lengthdir_y(12,0),fricbullet)
my_id.direction=0
my_id.speed=start_speed
my_id.target=1
start_speed-=1

dir+=22.5
}
sound_play(cymbal)
}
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
