// object objWerewolfTop (index 23)
// sprite: sprWerewolfTop
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
speed=10
image_speed=0.35
image_xscale=3
image_yscale=3
alarm[0]=2
alarm[1]=120
repeat (30) {
instance_create(random(room_width),random(room_height),objTree)
}
hurt=0
life=4
alarm[2]=600
if !instance_exists(objTimer) global.points=0
// --- end code ---

// ===== EVENT: alarm[2] (type=2, subtype=2) =====
// --- code action ---
if round(random(10))=2 and global.showcd=0 {
instance_create(random(room_width),random(room_height),objCDTopDown)
}
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
dir=random(360)
if instance_number(objHumanTop)+instance_number(objBomber)<5 instance_create(room_width/2+lengthdir_x(room_width*0.7,dir),room_height/2+lengthdir_y(room_height*0.7,dir),choose(objHumanTop,objHumanTop,objHumanTop,objBomber))
alarm[1]=50+random(60)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if direction>90 and direction<270 my_id=instance_create(x+lengthdir_x(16,direction+90),y+lengthdir_y(16,direction+90),objStep) else my_id=instance_create(x+lengthdir_x(16,direction-90),y+lengthdir_y(16,direction-90),objStep)
my_id.image_angle=direction
my_id.image_yscale*=sign(image_yscale)
alarm[0]=4
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if life+1<=0 {global.deathcause=0 game_over() room=rmGameOver}
depth=1000-(y+24)
if direction>90 and direction<270 image_yscale=-3 else image_yscale=3
image_angle=direction
// --- end code ---

// ===== EVENT: collision with objBomber (type=4, subtype=28) =====
// --- code action ---
with other {
repeat (8) {
my_id=instance_create(x,y,objSmoke)
my_id.direction=random(360)
my_id.speed=8+random(3)
my_id.friction=0.2
my_id.image_xscale=2
my_id.image_yscale=2
my_id.image_blend=merge_color(c_red,c_maroon,random(0.25))
}
repeat (5) {
instance_create(x,y,objSkeletonTopdown)
}
instance_destroy()
}
global.points+=1
sound_play(choose(sndKill1,sndKill2,sndKill3))
// --- end code ---

// ===== EVENT: collision with objBullet (type=4, subtype=27) =====
// --- code action ---
with other instance_destroy()
if hurt=0 life-=1
hurt=30
sound_play(sndHurt)
// --- end code ---

// ===== EVENT: collision with objHumanTop (type=4, subtype=25) =====
// --- code action ---
with other {
repeat (8) {
my_id=instance_create(x,y,objSmoke)
my_id.direction=random(360)
my_id.speed=8+random(3)
my_id.friction=0.2
my_id.image_xscale=2
my_id.image_yscale=2
my_id.image_blend=merge_color(c_red,c_maroon,random(0.25))
}
repeat (5) {
instance_create(x,y,objSkeletonTopdown)
}
instance_destroy()
}
global.points+=1
sound_play(choose(sndKill1,sndKill2,sndKill3))
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
direction-=6
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
direction+=6
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if x>room_width x-=room_width
if x<0 x+=room_width
if y>room_height y-=room_height
if y<0 y+=room_height
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if hurt>0 {
hurt-=1
draw_sprite_ext(sprite_index,image_index,x-2,y,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y-2,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y+2,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x+2,y,image_xscale,image_yscale,image_angle,c_black,image_alpha)


d3d_set_fog(1,merge_color(c_orange,c_white,random(1)),0,0)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
d3d_set_fog(0,0,0,0)
} else draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)

i=0
repeat (5) {
if i>life add=1 else add=0
draw_sprite_ext(sprLifebar,add,48+36*i,32,3,3,0,c_white,1)
i+=1
}
// --- end code ---
