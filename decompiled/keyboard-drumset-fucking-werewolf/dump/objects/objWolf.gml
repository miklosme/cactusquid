// object objWolf (index 17)
// sprite: sprWerewolf
// mask: sprWerewolfMask
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
image_speed=0.25
hurt=0
bgblink=0
reload=0
life=2
on=0
speedup=0
global.headcount=0
crates=0
if !instance_exists(objTimer) global.showcd=0
watchout=170
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if bgblink=1 {
background_color=make_color_hsv(30,random(255),255)
objAtmosphere.color1=background_color
}
if reload>0 reload-=1
depth=100-(y+100)
if sprite_index=sprWolfSpinn {
if on>0 {
on-=1
image_angle-=23
if image_index<9 image_index+=0.5
} else {
image_angle-=17
if image_index>0 image_index-=0.5 else {image_angle=0 sprite_index=sprWerewolfrun image_speed=0.5}
reload=60
}
}
// --- end code ---

// ===== EVENT: collision with objFalling (type=4, subtype=22) =====
// --- code action ---
if other.y<y+56 exit
if sprite_index=sprWolfSpinn {
global.headcount+=1
with other {
my_id=instance_create(x,y,objHumanPiece)
my_id.direction=25
my_id.speed=4
my_id.depth=100
with my_id motion_add(180,10)
my_id=instance_create(x,y,objHumanPiece)
my_id.direction=-25
my_id.speed=4
my_id.depth=100
my_id.image_index=2
with my_id motion_add(180,10)
my_id=instance_create(x,y,objHumanPiece)
my_id.direction=205
my_id.speed=4
my_id.image_index=1
with my_id motion_add(180,10)
repeat (12) {
my_id=instance_create(x-32+random(64),y+16,objSmoke)
my_id.direction=45+random(90)
my_id.image_angle=my_id.direction
my_id.image_xscale=3+random(3)
my_id.image_yscale=3+random(1)
my_id.speed=3+random(3)
my_id.friction=0.5
my_id.image_blend=merge_color(c_red,c_maroon,random(0.5))
with my_id motion_add(180,7)
instance_destroy()
}
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprWerewolfShadow,0,x,y,image_xscale,image_yscale,0,image_blend,0.5)
if hurt>0 {
hurt-=1
draw_sprite_ext(sprite_index,image_index,x-2,y,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y-2,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y+2,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x+2,y,image_xscale,image_yscale,image_angle,c_black,image_alpha)


d3d_set_fog(1,merge_color(c_orange,c_white,random(1)),0,0)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
d3d_set_fog(0,0,0,0)
}
else draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)

i=0
repeat (3) {
if i>life add=1 else add=0
draw_sprite_ext(sprLifeheart,add,48+48*i,32,3,3,0,c_white,1)
i+=1
}


if watchout>0 {
watchout-=1
my_x=-3+random(6)
my_y=-3+random(6)
draw_set_color(c_black)
draw_set_font(fntTitleScreen)
draw_set_halign(fa_center)
draw_text_transformed(room_width/2+my_x-2,room_height/2+my_y-48,"WATCH OUT!",2.25,2.25,0)
draw_text_transformed(room_width/2+my_x+2,room_height/2+my_y-48,"WATCH OUT!",2.25,2.25,0)
draw_text_transformed(room_width/2+my_x,room_height/2+my_y-2-48,"WATCH OUT!",2.25,2.25,0)
draw_text_transformed(room_width/2+my_x,room_height/2+my_y+2-48,"WATCH OUT!",2.25,2.25,0)
draw_set_color(c_white)
draw_text_transformed(room_width/2+my_x,room_height/2+my_y-48,"WATCH OUT!",2.25,2.25,0)
}

if speedup>0 {
speedup-=1
my_x=-3+random(6)
my_y=-3+random(6)
draw_set_color(make_color_hsv(random(255),255,255))
draw_set_font(fntTitleScreen)
draw_set_halign(fa_center)
draw_text_transformed(room_width/2+my_x-2,room_height/2+my_y-48,"SPEED UP!#USE YOUR SAW ON THEM!",2.25,2.25,0)
draw_text_transformed(room_width/2+my_x+2,room_height/2+my_y-48,"SPEED UP!#USE YOUR SAW ON THEM!",2.25,2.25,0)
draw_text_transformed(room_width/2+my_x,room_height/2+my_y-2-48,"SPEED UP!#USE YOUR SAW ON THEM!",2.25,2.25,0)
draw_text_transformed(room_width/2+my_x,room_height/2+my_y+2-48,"SPEED UP!#USE YOUR SAW ON THEM!",2.25,2.25,0)
draw_set_color(c_white)
draw_text_transformed(room_width/2+my_x,room_height/2+my_y-48,"SPEED UP!#USE YOUR SAW ON THEM!",2.25,2.25,0)
}
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if sprite_index=sprWerewolfrun {
image_index=0
image_speed=0
on=22
sprite_index=sprWolfSpinn
sound_play(sndSaw)
}
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
if y<384 y+=64
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if y>280 y-=64
// --- end code ---
