init_dialogue()
size=400+random(400)
dir=floor(random(4))
h=random(255)
s=random(100)
v=70+random(70)
global.color=make_color_hsv(h,s,v)
background_color=make_color_hsv(h,s,v/4)
global.start_x=floor(random(640/16))
global.start_y=floor(random(480/16))
h+=125
if h>255 h-=255
global.color2=make_color_hsv(h,s,v)
repeat (size)
{
if place_free(global.start_x*16,global.start_y*16) instance_create(global.start_x*16,global.start_y*16,objWall)
if round(random(3))=2 dir=floor(random(4))
global.start_x+=lengthdir_x(1,dir*90)
global.start_y+=lengthdir_y(1,dir*90)
if global.start_x*16<0 or global.start_x*16>640 or global.start_y*16<0 or global.start_y*16>room_width 
{
global.start_x=floor(random(640/16))
global.start_y=floor(random(480/16))
}
}
with objWall
{
wall_check()
image_blend=global.color
}
enemy_on=round(random(1))
enemies=random(10)
npc=round(random(1))*(1+random(10))*(1-enemy_on)
details=(1+random(60))
repeat enemies
{
//nothing=1
}
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
repeat (npc)
{
while (!place_free(start_x*16,start_y*16)) or place_free(start_x*16,start_y*16+1)
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
}
my_id=instance_create(start_x*16+8,start_y*16,objNpc)
my_id.image_blend=global.color2
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
}


repeat (details)
{
while (!place_free(start_x*16,start_y*16)) or place_free(start_x*16,start_y*16+1)
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
}
my_id=instance_create(start_x*16,start_y*16,objDetail)
if instance_exists(my_id)
{
my_id.image_blend=global.color
if round(random(3))>0 my_id.image_index+=16
}
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
}
left=round(random(1))
if left=1
{
while (place_free(start_x*16,start_y*16)) or (!place_free((start_x-1)*16,start_y*16)) or (place_free((start_x-1)*16,start_y*16+1))
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
}
my_id=instance_create(start_x*16+8,start_y*16,objDoor)
my_id.image_blend=global.color
}
else
{
while (place_free(start_x*16,start_y*16)) or (!place_free((start_x+1)*16,start_y*16)) or (place_free((start_x+1)*16,start_y*16+1))
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
}
my_id=instance_create(start_x*16+8,start_y*16,objDoor)
my_id.image_blend=global.color
my_id.image_xscale=-1
}
left=round(random(1))
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
if left=1
{
while (place_free(start_x*16,start_y*16)) or (!place_free((start_x-1)*16,start_y*16)) or (place_free((start_x-1)*16,start_y*16+1))
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-5))
}
my_id=instance_create(start_x*16+8,start_y*16,objNextDoor)
my_id.image_blend=global.color
}
else
{
while (place_free(start_x*16,start_y*16)) or (!place_free((start_x+1)*16,start_y*16)) or (place_free((start_x+1)*16,start_y*16+1))
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-5))
}
my_id=instance_create(start_x*16+8,start_y*16,objNextDoor)
my_id.image_blend=global.color
my_id.image_xscale=-1
}
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-5))
while (!place_free(start_x*16,start_y*16)) or place_free(start_x*16,start_y*16+1)
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-5))
}
my_id=instance_create(start_x*16,start_y*16,objKey)
my_id.image_blend=make_color_hsv(h,s,255)

if round(random(1)) {
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-5))
while (!place_free(start_x*16,start_y*16)) or place_free(start_x*16,start_y*16+1)
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-5))
}
my_id=instance_create(start_x*16,start_y*16,objDealer)
my_id.image_blend=global.color2
}


repeat (round(random(3))) {
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
while (!place_free(start_x*16,start_y*16)) or place_free(start_x*16,start_y*16+1)
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
}
my_id=instance_create(start_x*16,start_y*16,objChest)
my_id.image_blend=make_color_hsv(h,s,255)
}

enemies=round(random(1))
if enemies=1
{


repeat (round(random(3)))
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
while (!place_free(start_x*16,start_y*16)) or place_free(start_x*16,start_y*16+1) or start_y*16=objDoor.y
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
}
if global.seed>5
{
my_id=instance_create(start_x*16+8,start_y*16,objTurret)
my_id.image_blend=make_color_hsv(h,s,255)
}
}

repeat (round(random(3)))
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
while (!place_free(start_x*16,start_y*16)) or place_free(start_x*16,start_y*16+1) or start_y*16=objDoor.y
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
}
my_id=instance_create(start_x*16+8,start_y*16,objSpikes)
my_id.image_blend=make_color_hsv(h,s,255)
}

repeat (round(random(3)))
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
while (!place_free(start_x*16,start_y*16)) or place_free(start_x*16,start_y*16+1) or start_y*16=objDoor.y
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
}
my_id=instance_create(start_x*16+8,start_y*16,objSpike)
my_id.image_blend=make_color_hsv(h,s,255)
}

repeat (round(random(3)))
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
while (!place_free(start_x*16,start_y*16)) or place_free(start_x*16,start_y*16+1) or start_y*16=objDoor.y
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
}
my_id=instance_create(start_x*16+8,start_y*16,objMine)
my_id.image_blend=make_color_hsv(h,s,255)
}
//end enemies
with parEnemy {if place_meeting(x,y,objKey) or place_meeting(x,y,objChest) or place_meeting(x,y,objNextDoor) or y=objNextDoor.y instance_destroy()}
}

cancer=round(random(1-enemies))
if cancer=1
{
repeat (round(random(3)))
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
while (!place_free(start_x*16,start_y*16)) or place_free(start_x*16,start_y*16+1) or start_y*16=objDoor.y
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
}
if global.seed>6
{
my_id=instance_create(start_x*16+8,start_y*16,objCancerBeast)
my_id.image_blend=make_color_hsv(h,s*2,255)
}
}

repeat (round(random(3)))
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
while (!place_free(start_x*16,start_y*16)) or place_free(start_x*16,start_y*16-1) or start_y*16=objDoor.y or point_distance(objDoor.x,objDoor.y,start_x*16,start_y*16)<128
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
}
if global.seed>9
{
my_id=instance_create(start_x*16+8,start_y*16,objCancerBat)
my_id.image_blend=make_color_hsv(h,s*2,255)
}
}
}

repeat (round(random(3)))
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
while (!place_free(start_x*16,start_y*16)) or place_free(start_x*16,start_y*16+1) or start_y*16=objDoor.y
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
}
if global.seed>12
{
my_id=instance_create(start_x*16+8,start_y*16,objCancerHead)
my_id.image_blend=make_color_hsv(h,s*2,255)
}
}

repeat (round(random(3)))
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
while (!place_free(start_x*16,start_y*16)) or place_free(start_x*16,start_y*16+1) or start_y*16=objDoor.y
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-2))
}
if global.seed>15
{
my_id=instance_create(start_x*16+8,start_y*16,objCancerApe)
my_id.image_blend=make_color_hsv(h,s*2,255)
}
}

if npc>0
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-5))
while (!place_free(start_x*16,start_y*16)) or place_free(start_x*16,start_y*16+1) or start_y*16=objNextDoor.y
{
start_x=1+round(random(room_width/16-2))
start_y=1+round(random(room_height/16-5))
}
my_id=instance_create(start_x*16+8,start_y*16,objMercenary)
}

global.enemycolor=make_color_hsv(h,s*2,255)
