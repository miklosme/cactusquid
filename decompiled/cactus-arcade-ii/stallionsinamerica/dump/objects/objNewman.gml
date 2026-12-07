// object objNewman (index 27)
// sprite: sprPlayer
// mask: sprite23
// parent: objPlayer
// solid=0 visible=1 depth=-1000 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_yscale=3
image_xscale=2
image_blend=make_color_hsv(random(255),100,255-random(100))
image_speed=0
global.playercolor=image_blend
move_contact_solid(270,100)
reload=0
//view_angle[0]=10
//draw_set_blend_mode(bm_add)
on=1
energie=100
next=360
gun1=1
gun2=3
max1=12
max2=50
gun=gun1
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
sound_play(explode1) 
repeat(7) instance_create(x-image_xscale*16+random(image_xscale*32),y-image_yscale*16+random(image_yscale*32),objExplosion)
repeat(4) {my_id=instance_create(x-16+random(32),y-16+random(32),objBigExplosion) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=3 my_id.vspeed=-abs(my_id.vspeed)}
repeat(3) {my_id=instance_create(x-16+random(32),y-20+random(40),objChunk) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=random(5) my_id.vspeed=-abs(my_id.vspeed) my_id.image_blend=image_blend}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
sprite_index=sprPlayer
if place_free(x,y+1) {if place_meeting(x,y,objLadder) and vspeed>=0 {sprite_index=sprClimb gravity=0 vspeed=0} else gravity=0.4} else gravity=0
if gravity>0 {sprite_index=sprJump image_index+=0.25}
//view_angle[0]=(room_width/2-(view_xview[0]+320))*0.01
if mouse_x>x image_xscale=2 else image_xscale=-2
previous=view_xview[0]
view_xview[0]=(x+mouse_x)/2-320
view_yview[0]=(y+mouse_y)/2-160
if view_yview[0]>800-320 view_yview[0]=800-320
background_y[0]=view_yview[0]
background_y[1]=view_yview[0]+10
background_x[0]+=view_xview[0]-previous
background_x[1]+=view_xview[0]-previous
if !place_meeting(x,y,objEnemy) and reload=0 {if energie<100 energie+=0.25}
background_color=merge_color(global.bgcolor,global.bgcolor2,0.5-lengthdir_x(0.5,energie*14.4))
if !instance_exists(objEnemy) 
{
if next>0 next-=1 else room=intro
}
if reload>0 reload-=1
if y>room_height+200 {instance_destroy()}
// --- end code ---

// ===== EVENT: collision with objEnemy (type=4, subtype=14) =====
// --- code action ---
if energie>0 energie-=1*global.difficulty else instance_destroy()
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=4) =====
// --- code action ---
move_contact_solid(direction,speed)
vspeed=0
// --- end code ---

// ===== EVENT: keyboard W (type=5, subtype=87) =====
// --- code action ---
if place_meeting(x,y,objLadder) {y-=2 image_index+=0.1}
// --- end code ---

// ===== EVENT: keyboard S (type=5, subtype=83) =====
// --- code action ---
if place_meeting(x,y,objLadder) {if place_free(x,y+2) y+=2 image_index+=0.1}
// --- end code ---

// ===== EVENT: keyboard D (type=5, subtype=68) =====
// --- code action ---
if place_free(x+5,y) x+=5
image_index+=0.25
//image_xscale=2
// --- end code ---

// ===== EVENT: keyboard A (type=5, subtype=65) =====
// --- code action ---
if place_free(x-5,y) x-=5
image_index+=0.25
//image_xscale=-2
// --- end code ---

// ===== EVENT: mouse global_right_button (type=6, subtype=51) =====
// --- code action ---
if reload=0
{
gun=gun2
on=1
if global.ammo<1 {gun=0 global.ammo=0} else global.ammo-=1
sound_play(shoot)
if gun=0
{
reload=10
my_id=instance_create(x,y-8,objBullet)
with my_id
{
direction=point_direction(x,y,mouse_x,mouse_y)
add_x=lengthdir_x(8,direction)
add_y=lengthdir_y(8,direction)
i=0
while !place_meeting(x,y,objBlock) and !place_meeting(x,y,objEnemy) and i<80
{
x+=add_x
y+=add_y
i+=1
}
y+=-8+random(16)
x+=-8+random(16) xprevious=x yprevious=x
}
dir=point_direction(x,y,mouse_x,mouse_y)
my_id=instance_create(x+lengthdir_x(24,dir),y+lengthdir_y(24,dir),objCartridge)
my_id.direction=dir+90*sign(image_xscale)+random(40)*sign(image_xscale)
my_id.speed=7+random(2)
my_id.image_blend=image_blend
}

if gun=2
{
reload=3
my_id=instance_create(x,y-8,objBullet)
with my_id
{
direction=point_direction(x,y,mouse_x,mouse_y)
add_x=lengthdir_x(8,direction)
add_y=lengthdir_y(8,direction)
i=0
while !place_meeting(x,y,objBlock) and !place_meeting(x,y,objEnemy) and i<80
{
x+=add_x
y+=add_y
i+=1
}
y+=-8+random(16)
x+=-8+random(16) xprevious=x yprevious=x
}
dir=point_direction(x,y,mouse_x,mouse_y)
my_id=instance_create(x+lengthdir_x(24,dir),y+lengthdir_y(24,dir),objCartridge)
my_id.direction=dir+90*sign(image_xscale)+random(40)*sign(image_xscale)
my_id.speed=7+random(2)
my_id.image_blend=image_blend
}

if gun=1
{
reload=20
repeat (12)
{
my_id=instance_create(x,y-8,objBullet)
with my_id
{
direction=point_direction(x,y,mouse_x,mouse_y)-5+random(10)
add_x=lengthdir_x(8,direction)
add_y=lengthdir_y(8,direction)
i=0
while !place_meeting(x,y,objBlock) and !place_meeting(x,y,objEnemy) and i<80
{
x+=add_x
y+=add_y
i+=1
}
y+=-8+random(16)
x+=-8+random(16) xprevious=x yprevious=x
}
}
dir=point_direction(x,y,mouse_x,mouse_y)
my_id=instance_create(x+lengthdir_x(24,dir),y+lengthdir_y(24,dir),objCartridge)
my_id.direction=dir+90*sign(image_xscale)+random(40)*sign(image_xscale)
my_id.speed=7+random(2)
my_id.image_blend=image_blend
my_id.image_xscale+=0.5
my_id.image_yscale+=1
}

if gun=3
{
global.ammo-=10
reload=50
dir=point_direction(x,y-8,mouse_x,mouse_y)
my_id=instance_create(x+lengthdir_x(32,dir),y-8+lengthdir_y(32,dir),objGrenade)
my_id.direction=dir
my_id.speed=12
my_id.image_blend=image_blend
my_id=instance_create(x+lengthdir_x(24,dir),y+lengthdir_y(24,dir),objCartridge)
my_id.direction=dir+90*sign(image_xscale)+random(40)*sign(image_xscale)
my_id.speed=7+random(2)
my_id.image_blend=image_blend
my_id.image_xscale+=1
my_id.image_yscale+=2
}

if gun=4
{
reload=40
dir=point_direction(x,y-8,mouse_x,mouse_y)
my_id=instance_create(x+lengthdir_x(32,dir),y-8+lengthdir_y(32,dir),objRocket)
my_id.direction=dir
my_id.speed=12
my_id.image_blend=image_blend
my_id=instance_create(x+lengthdir_x(24,dir),y+lengthdir_y(24,dir),objCartridge)
my_id.direction=dir+90*sign(image_xscale)+random(40)*sign(image_xscale)
my_id.speed=7+random(2)
my_id.image_blend=image_blend
my_id.image_xscale+=1
my_id.image_yscale+=2
}
if global.ammo<0 global.ammo=0
}
// --- end code ---

// ===== EVENT: mouse global_left_button (type=6, subtype=50) =====
// --- code action ---
if reload=0
{
gun=gun1
on=1
if global.ammo<1 {gun=0 global.ammo=0} else global.ammo-=1
sound_play(shoot)
if gun=0
{
reload=10
my_id=instance_create(x,y-8,objBullet)
with my_id
{
direction=point_direction(x,y,mouse_x,mouse_y)
add_x=lengthdir_x(8,direction)
add_y=lengthdir_y(8,direction)
i=0
while !place_meeting(x,y,objBlock) and !place_meeting(x,y,objEnemy) and i<80
{
x+=add_x
y+=add_y
i+=1
}
y+=-8+random(16)
x+=-8+random(16) xprevious=x yprevious=x
}
dir=point_direction(x,y,mouse_x,mouse_y)
my_id=instance_create(x+lengthdir_x(24,dir),y+lengthdir_y(24,dir),objCartridge)
my_id.direction=dir+90*sign(image_xscale)+random(40)*sign(image_xscale)
my_id.speed=7+random(2)
my_id.image_blend=image_blend
}

if gun=2
{
reload=3
my_id=instance_create(x,y-8,objBullet)
with my_id
{
direction=point_direction(x,y,mouse_x,mouse_y)
add_x=lengthdir_x(8,direction)
add_y=lengthdir_y(8,direction)
i=0
while !place_meeting(x,y,objBlock) and !place_meeting(x,y,objEnemy) and i<80
{
x+=add_x
y+=add_y
i+=1
}
y+=-8+random(16)
x+=-8+random(16) xprevious=x yprevious=x
}
dir=point_direction(x,y,mouse_x,mouse_y)
my_id=instance_create(x+lengthdir_x(24,dir),y+lengthdir_y(24,dir),objCartridge)
my_id.direction=dir+90*sign(image_xscale)+random(40)*sign(image_xscale)
my_id.speed=7+random(2)
my_id.image_blend=image_blend
}

if gun=1
{
global.ammo-=4
reload=12
repeat (12)
{
my_id=instance_create(x,y-8,objBullet)
with my_id
{
direction=point_direction(x,y,mouse_x,mouse_y)-5+random(10)
add_x=lengthdir_x(8,direction)
add_y=lengthdir_y(8,direction)
i=0
while !place_meeting(x,y,objBlock) and !place_meeting(x,y,objEnemy) and i<80
{
x+=add_x
y+=add_y
i+=1
}
y+=-8+random(16)
x+=-8+random(16) xprevious=x yprevious=x
}
}
dir=point_direction(x,y,mouse_x,mouse_y)
my_id=instance_create(x+lengthdir_x(24,dir),y+lengthdir_y(24,dir),objCartridge)
my_id.direction=dir+90*sign(image_xscale)+random(40)*sign(image_xscale)
my_id.speed=7+random(2)
my_id.image_blend=image_blend
my_id.image_xscale+=0.5
my_id.image_yscale+=1
}

if gun=3
{
reload=50
dir=point_direction(x,y-8,mouse_x,mouse_y)
my_id=instance_create(x+lengthdir_x(32,dir),y-8+lengthdir_y(32,dir),objGrenade)
my_id.direction=dir
my_id.speed=12
my_id.image_blend=image_blend
my_id=instance_create(x+lengthdir_x(24,dir),y+lengthdir_y(24,dir),objCartridge)
my_id.direction=dir+90*sign(image_xscale)+random(40)*sign(image_xscale)
my_id.speed=7+random(2)
my_id.image_blend=image_blend
my_id.image_xscale+=1
my_id.image_yscale+=2
}

if gun=4
{
reload=40
dir=point_direction(x,y-8,mouse_x,mouse_y)
my_id=instance_create(x+lengthdir_x(32,dir),y-8+lengthdir_y(32,dir),objRocket)
my_id.direction=dir
my_id.speed=12
my_id.image_blend=image_blend
my_id=instance_create(x+lengthdir_x(24,dir),y+lengthdir_y(24,dir),objCartridge)
my_id.direction=dir+90*sign(image_xscale)+random(40)*sign(image_xscale)
my_id.speed=7+random(2)
my_id.image_blend=image_blend
my_id.image_xscale+=1
my_id.image_yscale+=2
}
if global.ammo<0 global.ammo=0
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
if sprite_index=sprJump test=8 else test=0
draw_sprite_ext(sprArm,gun,x,y-8+test,4,image_xscale*0.75,point_direction(x,y-8+test,mouse_x,mouse_y),image_blend,image_alpha)
dist=point_distance(x,y-8+test,mouse_x,mouse_y)
dir=point_direction(x,y-8+test,mouse_x,mouse_y)
i=0
my_dist=0
repeat (3)
{
my_dist+=dist/3
draw_sprite_ext(sprAim,i,x+lengthdir_x(my_dist,dir),y-8+test+lengthdir_y(my_dist,dir),image_xscale,image_yscale,image_angle,c_white,image_alpha)
i+=1
}
if (reload>max1-2 and gun=gun1) or (reload>max2-2 and gun=gun2) draw_sprite_ext(sprFire,random(3),x+lengthdir_x(32,dir),y-8+lengthdir_y(32,dir),2+random(1),2+random(1),dir,global.firecolor,image_alpha)
draw_set_color(image_blend)
draw_set_font(font0)
draw_set_halign(fa_center)
draw_text_transformed(view_xview[0]+320,view_yview[0]+24,"AMMO:"+string(global.ammo),2,3,0)
draw_rectangle(view_xview[0]+120,view_yview[0]+24,view_xview[0]+120+4*energie,view_yview[0]+16,0)
// --- end code ---

// ===== EVENT: keypress W (type=9, subtype=87) =====
// --- code action ---
if !place_free(x,y+1) and !place_meeting(x,y,objLadder) vspeed=-12
// --- end code ---
