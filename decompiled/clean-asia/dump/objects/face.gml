// object face (index 20)
// sprite: sprite20
// mask: -1
// parent: -100
// solid=0 visible=0 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
global.finished_china=0
global.finished_korea=0
global.finished_thailand=0
global.game_score=0
if file_exists("clean_asia.dat")
{
my_file=file_text_open_read("clean_asia.dat")
global.highscore=file_text_read_string(my_file)
file_text_close(my_file)
global.highscore=real(global.highscore)
}
else
{
my_file=file_text_open_write("clean_asia.dat")
global.highscore=0
file_text_write_string(my_file,"0")
file_text_close(my_file)
}
h=0
image_speed=0
image_alpha=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if visible=0 exit
if image_alpha<1 image_alpha+=0.01
if h<255 h+=1 else h=0
image_blend=make_color_hsv(h,255,255)
if y>1000 instance_destroy()
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
if !instance_exists(quit_game) instance_create(x,y,quit_game)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if instance_exists(quit_game) exit

if visible=0 or speed>0 exit
gravity=0.2
gravity_direction=270
sound_play(enter_snd)
// --- end code ---
