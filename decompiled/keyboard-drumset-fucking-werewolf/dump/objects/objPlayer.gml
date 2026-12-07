// object objPlayer (index 0)
// sprite: sprEskimo
// mask: sprBodyMask
// parent: -100
// solid=0 visible=1 depth=-3 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.25
image_xscale=1.5
image_yscale=1.5
moved=0
powerup=0
hurt=0
life=2
move_contact_solid(270,96)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if keyboard_check_direct(vk_left) or keyboard_check_direct(vk_right) {
if gravity=0 sprite_index=sprEskimorun
} else {
if gravity=0 sprite_index=sprEskimo
}

if place_free(x,y+1) {
gravity=0.7
sprite_index=sprEskimojump
if vspeed<0 {
if image_index<4 image_index+=0.4
} else {
if image_index<8 image_index+=0.8
}
image_speed=0
} else {
gravity=0
image_speed=0.25
}
moved=0
// --- end code ---

// ===== EVENT: collision with objBat (type=4, subtype=38) =====
// --- code action ---
if hurt>0 exit
times=global.pickups
if times>5 time=5
sound_play(sndBat1)
repeat (times) {
dir=random(360)
my_id=instance_create(x+lengthdir_x(32,dir),y+lengthdir_y(32,dir),objLostPickup)
my_id.direction=dir
my_id.speed=6+random(4)
}
hurt=60
global.pickups-=5
if global.pickups<=0 global.pickups=0
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=1) =====
// --- code action ---
if other.solid=0 exit
move_contact_solid(direction,speed*2)
vspeed=0
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
image_xscale=1.5
if x<room_width+64 x+=12 else x=-48
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
image_xscale=-1.5
if x>-64 x-=12 else x=room_width+48
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y<room_height+64 exit
if life>0 and !instance_exists(objGoodBat) {
life-=1
instance_create(x,room_height+48,objGoodBat)
global.respawn=1
}

if global.respawn=0 and life<=0 {
if current_time-objTimer.start>=37000 and global.pickups<10 {
global.deathcause=0
game_over() room=rmGameOver
} else {
room=level1Fall
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if hurt>0 {
hurt-=1
my_x=-hurt*0.15+random(hurt*0.3)
my_y=-hurt*0.15+random(hurt*0.3)
draw_sprite_ext(sprite_index,image_index,x-2+my_x,y+my_y,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x+my_x,y-2+my_y,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x+my_x,y+2+my_y,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x+2+my_x,y+my_y,image_xscale,image_yscale,image_angle,c_black,image_alpha)
d3d_set_fog(1,merge_color(c_red,c_yellow,random(1)),0,0)
draw_sprite_ext(sprite_index,image_index,x+my_x,y+my_y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
d3d_set_fog(0,0,0,0)
exit
}

if powerup>0 {
powerup-=1
draw_sprite_ext(sprite_index,image_index,x-2,y,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y-2,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y+2,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x+2,y,image_xscale,image_yscale,image_angle,c_black,image_alpha)
d3d_set_fog(1,merge_color(c_orange,c_white,random(1)),0,0)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
d3d_set_fog(0,0,0,0)
} else draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,c_white,image_alpha)

//if sprite_index=sprBodyWalk draw_sprite_ext(sprHeadWalk,image_index,x-image_xscale*8,y-39,image_xscale,image_yscale,0,c_white,1) else draw_sprite_ext(sprHead,image_index,x-image_xscale*8,y-39,image_xscale,image_yscale,0,c_white,1)
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if !place_free(x,y+6)
{
 vspeed=-16
 image_index=0
 image_speed=0
}
// --- end code ---
