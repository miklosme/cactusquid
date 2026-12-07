// object objNextDoor (index 9)
// sprite: sprGate
// mask: mskPlayer
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_index=0
image_speed=0
with objWall {if place_meeting(x,y,objNextDoor) instance_destroy()}
alpha=0
locked=1
index=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
image_speed=0.5
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if locked=0 {if image_index<7 image_index+=0.5}

if alpha>=1 {
draw_set_alpha(0.05)
draw_set_color(c_black)
repeat (50) {
draw_rectangle(-1,-1,641,481,0)
screen_refresh()
sleep(10)
}
draw_set_alpha(1)
with all {if persistent=0 instance_destroy()} instance_create(320,240,objLevel) save_game() sound_play(rmstart)}
// --- end code ---

// ===== EVENT: collision with objPlayer (type=4, subtype=2) =====
// --- code action ---
if locked=1 exit
with other instance_destroy()
alpha+=0.01
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
image_speed=0
image_index=7
instance_create(x,y,objPlayer)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if alpha>0
{
alpha+=0.01
draw_set_alpha(alpha)
draw_set_color(c_black)
draw_rectangle(-1,-1,641,481,0)
draw_set_alpha(1)
}
draw_my_sprite()
if locked=0 {draw_sprite_ext(sprArrow,index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha) if index<9 index+=0.5 else index=0}
// --- end code ---
