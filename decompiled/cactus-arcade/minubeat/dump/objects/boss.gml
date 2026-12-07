// object boss (index 14)
// sprite: sprite20
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
vspeed=4
energie=500
draw_x=0
draw_y=0
phase=0
reload=200
dir=0
image_speed=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if instance_exists(player) global.my_score=ceil((((360-player.timedir)*10)/60)*1000)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if energie<=0
{
energie=-100
vspeed=1
if hspeed>0 hspeed-=0.2 else {if hspeed<-0.2 hspeed+=0.2 else hspeed=0}
my_id=instance_create(x-sprite_width*0.5+random(sprite_width),y-sprite_height*0.5+random(sprite_height),explosion)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(4)
if y>580 {instance_destroy()}
exit
}

if phase=0
{
if y>150
{
if vspeed>0 vspeed-=0.1 else {vspeed=0 phase=1}
my_id=instance_create(x-106,y+84,explosion)
my_id.direction=235
my_id.speed=vspeed+1
my_id.vspeed+=vspeed
my_id.sprite_index=exp1
my_id.direction+=-10+random(20)
my_id=instance_create(x+106,y+84,explosion)
my_id.direction=305
my_id.speed=vspeed+1
my_id.vspeed+=vspeed
my_id.sprite_index=exp1
my_id.direction+=-10+random(20)

my_id=instance_create(x-52,y+102,explosion)
my_id.vspeed=vspeed+1
my_id.vspeed+=vspeed
my_id.sprite_index=exp1
my_id.direction+=-10+random(20)
my_id=instance_create(x+52,y+102,explosion)
my_id.vspeed=vspeed+1
my_id.vspeed+=vspeed
my_id.sprite_index=exp1
my_id.direction+=-10+random(20)
}
} 
if phase=1
{
if x>360 
{
if hspeed>-4 hspeed-=0.2
my_id=instance_create(x+106,y+84,explosion)
my_id.direction=305
my_id.speed=vspeed+1
my_id.vspeed+=vspeed
my_id.sprite_index=exp1
my_id.direction+=-10+random(20)
exit
}
else 
{
if hspeed<0 
{
hspeed+=0.2 
my_id=instance_create(x-106,y+84,explosion)
my_id.direction=235
my_id.speed=vspeed+1
my_id.vspeed+=vspeed
my_id.sprite_index=exp1
my_id.direction+=-10+random(20)
exit
}
}
if reload>0 reload-=1 else {if gameplay.alarm[0]=1 {reload=200 phase+=1 dir=0}}
if reload<130 and frac(gameplay.alarm[0]*0.5)=0
{
if frac(gameplay.alarm[0]*0.2)=0 sound_play(eshoot)
dir+=(55-reload*0.3)
my_id=instance_create(x-32+lengthdir_x(18,270-dir),y-32+lengthdir_y(18,270-dir),ebullet)
my_id.direction=270-dir
my_id.speed=4+((120-reload)*0.02)
my_id.sprite_index=bullet2
my_id=instance_create(x-34,y-32,explosion)
my_id.sprite_index=exp1
my_id.direction=random(360)
my_id.speed=random(2)
my_id=instance_create(x+32+lengthdir_x(18,270+dir),y-32+lengthdir_y(18,270+dir),ebullet)
my_id.direction=270+dir
my_id.speed=4+((120-reload)*0.02)
my_id.sprite_index=bullet2
my_id=instance_create(x+34,y-32,explosion)
my_id.sprite_index=exp1
my_id.direction=random(360)
my_id.speed=random(2)
}
}
if phase=2
{
if x>180 
{
if hspeed>-4 hspeed-=0.2
my_id=instance_create(x+106,y+84,explosion)
my_id.direction=305
my_id.speed=vspeed+1
my_id.vspeed+=vspeed
my_id.sprite_index=exp1
my_id.direction+=-10+random(20)
exit
}
else 
{
if hspeed<0 
{
hspeed+=0.2 
my_id=instance_create(x-106,y+84,explosion)
my_id.direction=235
my_id.speed=vspeed+1
my_id.vspeed+=vspeed
my_id.sprite_index=exp1
my_id.direction+=-10+random(20)
exit
}
else hspeed=0
if reload>0 reload-=1 else {if gameplay.alarm[0]=1 {reload=200 phase+=1 dir=0}}
if reload<130 and frac(gameplay.alarm[0]*0.1)=0
{
if frac(gameplay.alarm[0]*0.2)=0 sound_play(eshoot)
dir+=33
repeat (3)
{
my_id=instance_create(x-74+lengthdir_x(12,270-dir),y+lengthdir_y(12,270-dir)+48,fricbullet)
my_id.direction=270-dir
my_id.speed=2
//my_id.target=1
my_id.speed2=12
my_id=instance_create(x+74+lengthdir_x(12,270+dir),y+lengthdir_y(12,270+dir)+48,fricbullet)
my_id.direction=270+dir
my_id.speed=2
//my_id.target=1
my_id.speed2=12
dir+=120
}
}
}
}

if phase=3
{
if x<460 
{
if hspeed<4 hspeed+=0.2
my_id=instance_create(x-106,y+84,explosion)
my_id.direction=235
my_id.speed=vspeed+1
my_id.vspeed+=vspeed
my_id.sprite_index=exp1
my_id.direction+=-10+random(20)
exit
}
else 
{
if hspeed>0 
{
hspeed-=0.2 
my_id=instance_create(x+106,y+84,explosion)
my_id.direction=305
my_id.speed=vspeed+1
my_id.vspeed+=vspeed
my_id.sprite_index=exp1
my_id.direction+=-10+random(20)
exit
}
else hspeed=0
if reload>0 reload-=1 else {if gameplay.alarm[0]=1 {reload=200 phase=1 dir=0}}
if reload<130 and frac(gameplay.alarm[0]*0.1)=0
{
if frac(gameplay.alarm[0]*0.2)=0 sound_play(eshoot)
dir+=33
repeat (3)
{
my_id=instance_create(x-74+lengthdir_x(12,270-dir),y+lengthdir_y(12,270-dir)+48,fricbullet)
my_id.direction=270-dir
my_id.speed=2
//my_id.target=1
my_id.speed2=12
my_id=instance_create(x+74+lengthdir_x(12,270+dir),y+lengthdir_y(12,270+dir)+48,fricbullet)
my_id.direction=270+dir
my_id.speed=2
//my_id.target=1
my_id.speed2=12
dir+=120
}
}
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,global.inverted,round(x)+draw_x,round(y)+draw_y,image_xscale,image_yscale,image_angle-0.1+random(0.2),image_blend,image_alpha)
draw_x+=-0.1+random(0.2)
draw_y+=-0.1+random(0.2)
if round(random(20))=2 draw_x=0
if round(random(20))=2 draw_y=0
// --- end code ---
