// object objWerewolfContra (index 33)
// sprite: sprContraStill
// mask: sprContra
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
view_speed=0
dir=0
reload=0
gun=global.gun
image_xscale=2
image_yscale=2
angle=0
invincible=180
if global.tries<=0 {global.deathcause=0 game_over() room=rmGameOver}
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---

// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if invincible>0 invincible-=1
if reload>0 reload-=1
if keyboard_check_direct(vk_left) or keyboard_check_direct(vk_right) {
if gravity=0 sprite_index=sprContraRun
} else {
if gravity=0 sprite_index=sprContraStill
}

if hspeed>0.25 hspeed-=0.5 else hspeed=0

if keyboard_check_direct(vk_up) {
if gravity=0 {
dir=90
sprite_index=sprContraUp
if keyboard_check(vk_left) {dir=135 if gravity=0 sprite_index=sprContraCorner}
if keyboard_check(vk_right) {dir=45 if gravity=0 sprite_index=sprContraCorner}
}
} else {
if dir=90 or dir=45 dir=0
if dir=135 dir=0
if keyboard_check(vk_left) dir=180
if keyboard_check(vk_right) dir=0
}

if place_free(x,y+1) {
gravity=0.4
image_speed=0
sprite_index=sprContravolt
if image_index<4 image_index+=1
angle-=image_xscale*16.5
} else {
angle=0
image_speed=1
gravity=0
}

view_speed=(y-(view_yview[0]+312))*0.05
view_yview[0]+=view_speed

if view_yview[0]>room_height-544 view_yview[0]=room_height-544
if view_yview[0]<0 view_yview[0]=0
background_y[0]=view_yview[0]-88+(((928-544)-view_yview[0])*0.1)
background_y[1]=view_yview[0]-88+(((928-544)-view_yview[0])*0.3)
// --- end code ---

// ===== EVENT: collision with objThroatBlood (type=4, subtype=75) =====
// --- code action ---
if global.mortal=0 or invincible>0 exit
instance_destroy()
my_id=instance_create(x,y,objDeadContra)
my_id.direction=90+image_xscale*8
my_id.speed=6
my_id=instance_create(0,720,objWerewolfContra)
my_id.hspeed=8
invincible=180
global.tries-=1
// --- end code ---

// ===== EVENT: collision with objHeart (type=4, subtype=45) =====
// --- code action ---
if global.mortal=0 or invincible>0 exit
instance_destroy()
my_id=instance_create(x,y,objDeadContra)
my_id.direction=90+image_xscale*8
my_id.speed=6
my_id=instance_create(0,720,objWerewolfContra)
my_id.hspeed=8
global.tries-=1
// --- end code ---

// ===== EVENT: collision with objBossBullet (type=4, subtype=43) =====
// --- code action ---
if global.mortal=0 or invincible>0 exit
instance_destroy()
my_id=instance_create(x,y,objDeadContra)
my_id.direction=90+image_xscale*8
my_id.speed=6
my_id=instance_create(0,720,objWerewolfContra)
my_id.hspeed=8
global.tries-=1
// --- end code ---

// ===== EVENT: collision with objEye (type=4, subtype=40) =====
// --- code action ---
if global.mortal=0 or invincible>0 exit
instance_destroy()
my_id=instance_create(x,y,objDeadContra)
my_id.direction=90+image_xscale*8
my_id.speed=6
my_id=instance_create(0,720,objWerewolfContra)
my_id.hspeed=8
global.tries-=1
// --- end code ---

// ===== EVENT: collision with objJumpThrough (type=4, subtype=34) =====
// --- code action ---
if other.solid=0 exit
move_contact_solid(direction,speed)
vspeed=0
// --- end code ---

// ===== EVENT: keyboard X (type=5, subtype=88) =====
// --- code action ---
if reload>0 exit
if gun=0 {
my_id=instance_create(x+lengthdir_x(24,dir),y+lengthdir_y(24,dir),objContraBullet)
my_id.direction=dir-5+random(10)
my_id.speed=16
reload=3
}

if gun=1 {
i=0
repeat (9) {
my_id=instance_create(x+lengthdir_x(24,dir),y+lengthdir_y(24,dir),objContraBullet)
my_id.direction=dir-(i-4)*3
my_id.speed=16
i+=1
}
reload=15
}

if gun=2 {
my_id=instance_create(x+lengthdir_x(24,dir),y+lengthdir_y(24,dir),objContraRocket)
my_id.direction=dir-5+random(10)
my_id.speed=16
reload=5
}
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if place_free(x+8,y) {
if keyboard_check_direct(vk_up) and gravity=0 nothing=1 else x+=8
}
image_xscale=2
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if place_free(x-8,y) {
if keyboard_check_direct(vk_up) and gravity=0 nothing=1 else x-=8
}
image_xscale=-2
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y<room_height exit
y=room_height
instance_destroy()
my_id=instance_create(x,y,objDeadContra)
my_id.direction=90+image_xscale*8
my_id.speed=6
my_id=instance_create(0,480,objWerewolfContra)
my_id.hspeed=8
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,angle,image_blend,1-frac(invincible*0.5)*2)
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if !place_free(x,y+1) {image_speed=0 vspeed=-12}
// --- end code ---

// ===== EVENT: keypress A (type=9, subtype=65) =====
// --- code action ---
if keyboard_check(vk_control) if gun<2 gun+=1 else gun=0
// --- end code ---
