// object objDoor (index 8)
// sprite: sprGate
// mask: mskPlayer
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=100
image_speed=0
with objWall {if place_meeting(x,y,objDoor) instance_destroy()}
alpha=1
with parEnemy {if place_meeting(x,y,objNextDoor) instance_destroy()}
start=0
reload=30
gameover=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if global.players>0
{
instance_create(144,160,objGallery)
}
else image_speed=0.5
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(objPlayer) and !instance_exists(objGallery)
{
if alarm[0]>0 or image_speed>0 exit
if reload>0 {reload-=1 exit}
if start=1 and objNextDoor.alpha=0
{
if global.players>1 {delete_player() instance_create(144,160,objGallery)} else {if global.players=1 {delete_player() set_weapons() instance_create(x,y,objPlayer)}}
}
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
image_speed=0
image_index=7
instance_create(x,y,objPlayer)
start=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if alpha>0
{
alpha-=0.01
draw_set_alpha(alpha)
draw_set_color(c_black)
draw_rectangle(-1,-1,641,481,0)
draw_set_alpha(1)
}
else {depth=1 with objNextDoor depth=1}
draw_my_sprite()
if global.players<=0 and !instance_exists(objPlayer) and objNextDoor.alpha=0 and reload=0 {global.seed=0 gameover=1 room_persistent=0 draw_set_halign(fa_center) draw_set_font(font0) draw_set_color(c_white) draw_text(320,200,"G A M E   O V E R##Please try again!") draw_set_halign(fa_left)}
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if global.players<=0 and !instance_exists(objPlayer) and objNextDoor.alpha=0 and reload=0 {
if file_exists("gamedata") file_delete("gamedata")
draw_set_alpha(0.05)
draw_set_color(c_black)
repeat (50) {
draw_rectangle(-1,-1,641,481,0)
screen_refresh()
sleep(10)
}
draw_set_alpha(1)
with all {if persistent=0 instance_destroy()}

room=Menu
}
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if global.players<=0 and !instance_exists(objPlayer) and objNextDoor.alpha=0 and reload=0 {
if file_exists("gamedata") file_delete("gamedata")
draw_set_alpha(0.05)
draw_set_color(c_black)
repeat (50) {
draw_rectangle(-1,-1,641,481,0)
screen_refresh()
sleep(10)
}
draw_set_alpha(1)
with all {if persistent=0 instance_destroy()}
room=Menu
}
// --- end code ---
