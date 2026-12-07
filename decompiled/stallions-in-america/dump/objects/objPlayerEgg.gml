// object objPlayerEgg (index 23)
// sprite: sprMisc
// mask: sprite23
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
select=floor(random(2.99))
if select=0 {bgm_FadeVol(global.song1,100,1) bgm_Play(global.song1,1) global.current=global.song1}
if select=1 {bgm_FadeVol(global.song2,100,1) bgm_Play(global.song2,1) global.current=global.song2}
if select=2 {bgm_FadeVol(global.song3,100,1) bgm_Play(global.song3,1) global.current=global.song3}
draw_set_color(c_black)
draw_rectangle(-1,-1,641,481,0)
screen_refresh()
alarm[0]=200
vspeed=8
with objEnemy instance_destroy()
image_blend=global.miscolor
xscale=2
yscale=3
image_xscale=5
display_mouse_set(336,236)
view_xview[0]=x-304
view_yview[0]=y-156
alpha=1
y-=100
width=800+round(random(2816/32))*32
global.width=width
start_x=room_width/2-width*0.5
balloons=round(random(1))
chutes=round(random(1))
repeat (width/32)
{
instance_create(start_x,448,objBlock)
if round(random(5))=1 create_something(start_x)
if round(random(3))=1 instance_create(start_x,0,objZombie)
if round(random(10))=1 and balloons=1 instance_create(start_x,0,objBalloon)
start_x+=32
}
repeat (8)
{
instance_create(start_x,448,objBlock)
start_x+=32
}
image_xscale=2
image_yscale=3
sprite_index=sprEgg
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
sound_play(explode3)
sound_play(explode2)
repeat(7) instance_create(x-image_xscale*16+random(image_xscale*32),y-image_yscale*16+random(image_yscale*32),objExplosion)
repeat(4) {my_id=instance_create(x-16+random(32),y-16+random(32),objBigExplosion) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=3 my_id.vspeed=-abs(my_id.vspeed)}
repeat(3) {my_id=instance_create(x-16+random(32),y-20+random(40),objChunk) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=random(5) my_id.vspeed=-abs(my_id.vspeed) my_id.image_blend=image_blend}
instance_create(x,y-20,global.character)

global.my_x=x
global.my_y=y
with objEnemy
{
if point_distance(x,y,global.my_x,global.my_y)<120
{
repeat(6) instance_create(x-16+random(32),y-16+random(32),objExplosion)
repeat(10) {my_id=instance_create(x-16+random(32),y-16+random(32),objBlood) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=5}
repeat(8) {my_id=instance_create(x-16+random(32),y-20+random(40),objChunk) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=random(5) my_id.vspeed=-abs(my_id.vspeed) my_id.image_blend=image_blend}
instance_destroy()
}
}

with objMisc
{
if point_distance(x,y,global.my_x,global.my_y)<120
{
repeat(15) instance_create(x-image_xscale*16+random(image_xscale*32),y-image_yscale*16+random(image_yscale*32),objExplosion)
repeat(8) {my_id=instance_create(x-16+random(32),y-16+random(32),objBigExplosion) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=5}
repeat(10) {my_id=instance_create(x-16+random(32),y-20+random(40),objChunk) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=random(5) my_id.vspeed=-abs(my_id.vspeed) my_id.image_blend=image_blend}

global.my_x=x
global.my_y=y
with objEnemy
{
dist=point_distance(x,y,global.my_x,global.my_y)
if dist<=64
{
repeat(6) instance_create(x-16+random(32),y-16+random(32),objExplosion)
repeat(10) {my_id=instance_create(x-16+random(32),y-16+random(32),objBlood) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=5}
repeat(8) {my_id=instance_create(x-16+random(32),y-20+random(40),objChunk) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=random(5) my_id.vspeed=-abs(my_id.vspeed) my_id.image_blend=image_blend}
instance_destroy()
}
if dist>64 and dist<160
{
repeat (2) set_sprite()
repeat(10) {my_id=instance_create(x-16+random(32),y-16+random(32),objBlood) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=5}
energie=0
}
}
instance_destroy()
}
}
instance_destroy()
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if xscale<2 xscale+=0.1
if yscale<3 yscale+=0.1
previous=view_xview[0]
view_xview[0]=(x+mouse_x)/2-320
view_yview[0]=(y+mouse_y)/2-160
if view_yview[0]>800-320 view_yview[0]=800-320
background_y[0]=view_yview[0]
background_y[1]=view_yview[0]+10
background_x[0]+=view_xview[0]-previous
background_x[1]+=view_xview[0]-previous
// --- end code ---

// ===== EVENT: collision with objBullet (type=4, subtype=10) =====
// --- code action ---
if other.on=0 exit
other.on=0
if energie>0 {energie-=1 exit}
sound_play(explode3)
sound_play(explode2)
repeat(15) instance_create(x-image_xscale*16+random(image_xscale*32),y-image_yscale*16+random(image_yscale*32),objExplosion)
repeat(8) {my_id=instance_create(x-16+random(32),y-16+random(32),objBigExplosion) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=5}
repeat(10) {my_id=instance_create(x-16+random(32),y-20+random(40),objChunk) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=random(5) my_id.vspeed=-abs(my_id.vspeed) my_id.image_blend=image_blend}

global.my_x=x
global.my_y=y
with objEnemy
{
dist=point_distance(x,y,global.my_x,global.my_y)
if dist<=84
{
repeat(6) instance_create(x-16+random(32),y-16+random(32),objExplosion)
repeat(10) {my_id=instance_create(x-16+random(32),y-16+random(32),objBlood) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=5}
repeat(8) {my_id=instance_create(x-16+random(32),y-20+random(40),objChunk) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=random(5) my_id.vspeed=-abs(my_id.vspeed) my_id.image_blend=image_blend}
instance_destroy()
}
if dist>84 and dist<160
{
repeat (2) set_sprite()
repeat(10) {my_id=instance_create(x-16+random(32),y-16+random(32),objBlood) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=5}
energie=0
}
}
instance_destroy()
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=4) =====
// --- code action ---
if !place_free(x,y+vspeed) {move_contact_solid(direction,speed) speed=0} else {move_bounce_solid(0) speed*=0.5}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,xscale,yscale,image_angle,image_blend,image_alpha)
if alpha>0
{
alpha-=0.05
draw_set_alpha(alpha)
draw_set_color(c_black)
draw_rectangle(view_xview[0]-1,view_yview[0]-1,view_xview[0]+641,view_yview[0]+321,0)
draw_set_alpha(1)
}
// --- end code ---
