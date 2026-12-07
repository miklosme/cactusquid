// object objDealer (index 24)
// sprite: sprDealer
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
my_shop=random(10000)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if place_meeting(x,y,objPlayer)
{
if image_index<3 image_index+=0.25
}
else
{
if image_index>0 image_index-=0.25
}
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
if place_meeting(x,y,objPlayer)
{
sound_play(sndselect)
objPlayer.sprite_index=sprPlayer
if variable_global_exists("my_screen") sprite_delete(global.my_screen)
screen_save("pause.bmp")
global.my_screen=sprite_add(working_directory+"\pause.bmp",0,0,0,0,1,0,0)
global.shop=my_shop
room=GunShop
}
// --- end code ---
