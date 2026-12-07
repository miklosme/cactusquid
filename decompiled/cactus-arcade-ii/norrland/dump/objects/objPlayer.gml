// object objPlayer (index 45)
// sprite: sprNorthmanGun
// mask: sprNorthmanMask
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=8
image_blend=make_color_hsv(30,100,180)
image_speed=0
instance_create(x,-100,objRifleReload)
instance_create(x,-100,objCamera)
prev_index=0

move_contact_solid(270,-1)
wait=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
game_save("checkpoint")
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
instance_deactivate_region(view_xview[0]-100,-100,view_wview[0]+200,view_hview[0]+200,0,1)
instance_activate_region(view_xview[0]-100,-100,view_wview[0]+200,view_hview[0]+200,1)
instance_activate_object(objCamera)
instance_activate_object(objRifleReload)
instance_activate_object(objSurfacer)
instance_activate_object(objMosquitos)
instance_activate_object(objLandscape)
instance_activate_object(objSkipper)



if wait>0 wait-=1
if sprite_index=sprNorthmanGun {
if image_index>=2 and prev_index<2 sound_play(sndStep)
if image_index>=7 and prev_index<7 sound_play(sndStep)
}
if sprite_index=sprNorthmanShoot exit
if place_free(x,y+1) {
gravity=0.5
sprite_index=sprNorthmanJump
if vspeed<0 image_index=0 else {
if image_index<2 image_index+=0.25
} 
} else {
gravity=0
}
prev_index=image_index
if !keyboard_check_direct(vk_left) and !keyboard_check_direct(vk_right) and gravity=0 and sprite_index=sprNorthmanGun {
image_index=0
}


if keyboard_check_direct(vk_left) {
if keyboard_check_direct(vk_right) exit
if image_speed>0 exit
if image_speed>0 exit
if keyboard_check(ord('X')) exit
if sprite_index=sprNorthmanGun or sprite_index=sprNorthmanJump nothing=1 else exit
image_xscale=-4
if x<12 exit
if !place_meeting(x-6,y,objInvisibleWall) {
if place_free(x-6,y) {
x-=6 
if !place_free(x+6,y+1) and place_free(x,y+1) move_contact_solid(270,16)
} else {
if place_free(x-6,y-32) and abs(vspeed)=0 {
y-=32
x-=6 
move_contact_solid(270,32)
}
}
if vspeed=0 image_index+=0.5
}
}

if keyboard_check_direct(vk_right) {
if keyboard_check_direct(vk_left) exit
if image_speed>0 exit
if keyboard_check(ord('X')) exit
if sprite_index=sprNorthmanGun or sprite_index=sprNorthmanJump nothing=1 else exit
image_xscale=4
if !place_meeting(x+6,y,objInvisibleWall) {
if place_free(x+6,y) {
x+=6 
if !place_free(x-6,y+1) and place_free(x,y+1) move_contact_solid(270,16)
} else {
if place_free(x+6,y-32) and abs(vspeed)=0 {
y-=32
x+=6 
move_contact_solid(270,32)
}
}
if x>room_width {global.time+=1 if global.time>3 global.time=0 global.level+=1 room_restart()}
if vspeed=0 image_index+=0.5
}
}
// --- end code ---

// ===== EVENT: collision with objEnemy (type=4, subtype=48) =====
// --- code action ---
if other.object_index=objWolf and other.dead=0 {
global.enemy=sprWolfAttack
global.my_room=rmForrest1
other.dead=1
room_persistent=1
room_goto(rmFight)
}

if other.object_index=objMoose and other.dead=0 {
global.enemy=sprMooseAttack
global.my_room=rmForrest1
other.dead=1
room_persistent=1
room_goto(rmFight)
}

if (other.object_index=objBear or other.object_index=objBearCub) and other.dead=0 {
global.enemy=sprBearAttack
global.my_room=rmForrest1
other.dead=1
room_persistent=1
room_goto(rmFight)
}
// --- end code ---

// ===== EVENT: collision with objSolid (type=4, subtype=44) =====
// --- code action ---
move_contact_solid(direction,speed*2)
if !place_free(x,y+1) {
if vspeed>9 {
image_speed=0.25
sound_play(sndZap)
} else sprite_index=sprNorthmanGun
}
vspeed=0
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if keyboard_check(ord('X')) exit
if speed>0 exit
if gravity>0 exit
if global.ammo<=0 exit
if keyboard_check(vk_down) sprite_index=sprNorthmanShootSit else sprite_index=sprNorthmanShoot
image_index=0
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---

// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---

// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=sprNorthmanJump {
sprite_index=sprNorthmanGun
image_speed=0
}
if sprite_index=sprNorthmanShoot or sprite_index=sprNorthmanShootSit {
sprite_index=sprNorthmanGun
image_speed=0
}
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
if room_persistent=0 alarm[0]=1
room_persistent=0
wait=5
fade=1
move_contact_solid(270,100)
vspeed=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
x-=image_xscale
y-=image_xscale
image_blend=c_black
draw_snap()
image_blend=make_color_hsv(30,100,180)
y+=image_xscale
x+=image_xscale
draw_snap()
draw_set_font(font0)
draw_set_color(c_white)
//draw_text(view_xview[0]+100,64,fps)
// --- end code ---

// ===== EVENT: keypress R (type=9, subtype=82) =====
// --- code action ---
room_restart()
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
if keyboard_check(ord('X')) exit
if gravity>0 exit
if keyboard_check(ord('Z')) exit
if place_meeting(x,y,objMushroom) {
with objMushroom {
if place_meeting(x,y,objPlayer) {
objRifleReload.subtext="FOUND A MUSHROOM"
objRifleReload.my_string="PLOCKA EN SVAMP"
sound_play(sndPickUp)
objRifleReload.alarm[0]=120
global.mushrooms+=1
instance_destroy()
}
}
}

with objEnemy {
if dead=1 and meated=0 {
if place_meeting(x,y,objPlayer) {
if global.level=26 and global.fucked=0 {
meated=1
global.fucked=1
room_persistent=1
global.my_room=rmFuck
global.subtext="SINCE NOONE'S WATCHING!"
global.text="ÄNDÅ INGEN SOM SER!"
room_goto(rmMessage)
exit
}
level=26
objRifleReload.subtext="TOOK SOME MEAT"
objRifleReload.my_string="TOG LITE KÖTT"
repeat (15) {
my_id=instance_create(x,y,objBloodDrop)
my_id.direction=random(360)
my_id.speed=4+random(8)
}
sound_play(sndPickUp)
sound_play(sndMeat)
objRifleReload.alarm[0]=120
meated=1
global.meat+=1
}
}
}

with objTwigTree {
if current_twig<7 {
if place_meeting(x,y,objPlayer) {
shake=16
global.twig=current_twig
global.my_id=id
with objTwig {
if global.my_id=parent and image_index=global.twig {
gravity=0.5
}
}
sound_play(sndSwing)
current_twig+=1
}
}
}

with objTwig {
if on=0 and gravity=0 {
if place_meeting(x,y,objPlayer) {
objRifleReload.subtext="TOOK A TWIG"
objRifleReload.my_string="PLOCKA EN GREN"
objRifleReload.alarm[0]=120
sound_play(sndPickUp)
instance_destroy()
global.twigs+=1
}
}
}
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if keyboard_check(ord('X')) exit
if sprite_index!=sprNorthmanGun exit
if !place_free(x,y+1) {
vspeed=-10
}
// --- end code ---

// ===== EVENT: keyrelease Z (type=10, subtype=90) =====
// --- code action ---
if keyboard_check(ord('X')) exit
if sprite_index=sprNorthmanShoot or sprite_index=sprNorthmanShootSit {
if global.ammo>0{
shoot()
my_id=instance_create(x,y,objMuzzleFlame)
if sprite_index=sprNorthmanShootSit my_id.y+=5*image_yscale
my_id.image_xscale=image_xscale
my_id.image_yscale=image_yscale
sound_play(sndRifle)
sound_play(sndDrum)
global.ammo-=1
}
}
// --- end code ---
