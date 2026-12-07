// object player (index 0)
// sprite: sprPlayerArmed
// mask: sprPlayerMask
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=c64_orange
background_color=c64_navy
image_speed=0
global.done=0
active=0
my_hspeed=0
scale=1
treload=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if place_free(x,y+1) {image_speed=0.5 if keyboard_check(vk_up) and !place_free(x,y-1) gravity=0 else {gravity=0.4 sprite_index=sprPlayerJump}} else {if room=menuscreen {image_index=6 exit} active=1 gravity=0 image_speed=0 treload=5}
if !keyboard_check(vk_left) and !keyboard_check(vk_right) {if my_hspeed>0 my_hspeed-=0.2 else {if my_hspeed<-0.2 my_hspeed+=0.2 else my_hspeed=0} if gravity=0 image_index=6}
if sprite_index=sprPlayerHang {if my_hspeed>0 my_hspeed-=0.2 else {if my_hspeed<-0.2 my_hspeed+=0.2 else my_hspeed=0} if gravity=0 image_index=6}
if instance_exists(message) {my_hspeed=0 active=0}
if place_free(x+my_hspeed,y) and abs(my_hspeed)>0 
{
x+=my_hspeed
if gravity=0 image_index+=abs(my_hspeed)*0.125
if sign(my_hspeed)=0 nothing=1 else
{
if sign(my_hspeed)=sign(scale) {if gravity=0 {if keyboard_check(vk_left) or keyboard_check(vk_right) {if place_free(x,y+1) sprite_index=sprPlayerHang else sprite_index=sprPlayerArmed} else {if place_free(x,y+1) sprite_index=sprPlayerHang else sprite_index=sprPlayerSlide image_index=1}} } else {if gravity=0 {if place_free(x,y+1) sprite_index=sprPlayerHang else sprite_index=sprPlayerSlide image_index=0}}
}
}
else {if abs(my_hspeed)>0 {move_contact_solid(point_direction(x,y,x+my_hspeed,y),4) my_hspeed=0} else {if gravity=0 {if place_free(x,y+1) sprite_index=sprPlayerHang else sprite_index=sprPlayerArmed}}}

add=-keyboard_check(vk_left)
add+=keyboard_check(vk_right)
if place_free(x,y+1) and !place_free(x+add,y) {if vspeed>0 {if treload>0 treload-=1 else {treload=3 if vspeed>2 instance_create(x+add*4,y+16,trail)} if gravity>0 gravity=0.2 if speed>6 speed=6 scale=-add sprite_index=sprPlayerGlide}}
if vspeed>12 vspeed=12
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=32) =====
// --- code action ---
if instance_exists(screen_clear) exit
if other.object_index=boss {if other.sprite_index=sprDeadBoss exit}
instance_destroy()
repeat (8)
{
my_id=instance_create(x-10+random(20),y-10+random(20),blood)
my_id.direction=random(180)
my_id.speed=2+random(3)
}
repeat (3)
{
my_id=instance_create(x-5+random(10),y-5+random(10),hit)
my_id.image_blend=c64_red
}
sound_play(die)
gameplay.alarm[0]=60
// --- end code ---

// ===== EVENT: collision with enemygrenade (type=4, subtype=26) =====
// --- code action ---
instance_destroy()
repeat (8)
{
my_id=instance_create(x-10+random(20),y-10+random(20),blood)
my_id.direction=random(180)
my_id.speed=2+random(3)
}
repeat (3)
{
my_id=instance_create(x-5+random(10),y-5+random(10),hit)
my_id.image_blend=c64_red
}
sound_play(die)
gameplay.alarm[0]=60
// --- end code ---

// ===== EVENT: collision with pgren (type=4, subtype=15) =====
// --- code action ---
with other instance_destroy()
instance_create(other.x+8,other.y+8,hit)
sound_play(pickupsnd)
gameplay.grenades+=1
if gameplay.grenades>99 gameplay.grenades=99
// --- end code ---

// ===== EVENT: collision with pammo (type=4, subtype=14) =====
// --- code action ---
with other instance_destroy()
instance_create(other.x+8,other.y+8,hit)
sound_play(pickupsnd)
gameplay.ammo+=3
if gameplay.ammo>99 gameplay.ammo=99
// --- end code ---

// ===== EVENT: collision with door (type=4, subtype=9) =====
// --- code action ---
if global.done=1 {if !instance_exists(screen_clear) instance_create(x,y,screen_clear)}
// --- end code ---

// ===== EVENT: collision with key (type=4, subtype=6) =====
// --- code action ---
with other instance_destroy()
global.done=1
instance_create(other.x+8,other.y+8,hit)
sound_play(keysnd)
with door image_index=1
// --- end code ---

// ===== EVENT: collision with block (type=4, subtype=1) =====
// --- code action ---
move_contact_solid(direction,speed*2)
vspeed=0
sprite_index=sprPlayerArmed
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if active=0 exit
if sprite_index=sprPlayerGlide nothing=1 else scale=1
if sprite_index=sprPlayerHang exit
if !place_free(x-1,y) {my_hspeed=0 x+=1}
my_hspeed+=0.25
if my_hspeed>4 my_hspeed=4
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if active=0 exit
if sprite_index=sprPlayerGlide nothing=1 else scale=-1
if sprite_index=sprPlayerHang exit
if !place_free(x+1,y) {my_hspeed=0 x-=1}
my_hspeed-=0.25
if my_hspeed<-4 my_hspeed=-4
// --- end code ---

// ===== EVENT: other user0 (type=7, subtype=10) =====
// --- code action ---

// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
view_xview[0]=player.x-320
view_yview[0]=player.y-200
if view_xview[0]<0 view_xview[0]=0
if view_xview[0]+640>room_width view_xview[0]=room_width-640
if view_yview[0]<0 view_yview[0]=0
if view_yview[0]+480>room_height view_yview[0]=room_height-480
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
gameplay.alarm[0]=30
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap2()
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if room=menuscreen exit
if active=0 or gameplay.ammo<1 exit
if gravity=0 
{
if sprite_index=sprPlayerArmed or sprite_index=sprPlayerSlide
{
gameplay.gunshots+=1 
gameplay.ammo-=1 
sound_play(shoot) 
instance_create(x-1+scale*16,y,hit) 
instance_create(x,y,bullet)
}
if sprite_index=sprPlayerHang
{
gameplay.gunshots+=1 
gameplay.ammo-=1 
sound_play(shoot) 
instance_create(x,y+20,hit) 
instance_create(x,y+8,bullet2)
}
}
else
{
if sprite_index=sprPlayerGlide
{
gameplay.gunshots+=1 
gameplay.ammo-=1 
sound_play(shoot) 
instance_create(x-1+scale*16,y,hit) 
instance_create(x-1+scale*8,y,bullet)
}
}
// --- end code ---

// ===== EVENT: keypress X (type=9, subtype=88) =====
// --- code action ---
if room=menuscreen exit
if active=0 or gameplay.grenades<1 exit
gameplay.grenades-=1
sound_play(throw)
my_id=instance_create(x,y,grenade)
if sprite_index=sprPlayerHang
{
my_id.vspeed=2
}
else
{
my_id.hspeed=scale*4
my_id.vspeed=-3-keyboard_check(vk_up)*2+keyboard_check(vk_down)*2
}
gameplay.grenadewaste+=1
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if active=0 exit
if !place_free(x,y+1) {sound_play(jump) vspeed=-8 exit}
if !place_free(x+1,y) or !place_free(x-3,y) {sound_play(jump) instance_create(x,y,hit) vspeed=-7 if !place_free(x+3,y) {my_hspeed=-6 scale=-1} else {my_hspeed=6 scale=1} instance_create(x,y,hit)}
// --- end code ---
