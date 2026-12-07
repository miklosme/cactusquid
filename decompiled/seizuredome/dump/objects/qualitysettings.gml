// object qualitysettings (index 32)
// sprite: sprite20
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
active=0
start=0
draw_x=0
draw_y=0
if file_exists("seizurefile")
{
my_file=file_text_open_read("seizurefile")
global.name=file_text_read_string(my_file)
file_text_readln(my_file)
global.highscore=file_text_read_string(my_file)
global.highscore=real(global.highscore)
file_text_readln(my_file)
global.scale=file_text_read_string(my_file)
global.scale=real(global.scale)
file_text_close(my_file)
keyboard_string=global.name
}
else
{
global.name=""
global.highscore=0
global.scale=1
keyboard_string=""
}
stage=0
alpha=0
fade=0
x=200+(global.scale*400)
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if stage=0 exit
x+=2
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if stage=0 exit
x-=2
// --- end code ---

// ===== EVENT: mouse global_left_released (type=6, subtype=56) =====
// --- code action ---
active=0
// --- end code ---

// ===== EVENT: mouse global_left_pressed (type=6, subtype=53) =====
// --- code action ---
active=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_x+=0.2-random(0.4)
draw_y+=0.2-random(0.4)
if round(random(60))=2 draw_x=0
if round(random(60))=2 drwa_y=0
draw_set_font(font1)
draw_set_color(c_white)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_alpha(alpha)
if fade=0 {if alpha<1 alpha+=0.05}
if fade=1 {if alpha>0 alpha-=0.025 else {fade=0 stage=1}}
if stage=0
{
draw_set_font(font0)
if string_length(keyboard_string)>15 keyboard_string=string_copy(keyboard_string,1,15)
keyboard_string=string_replace_all(keyboard_string,"#","")
keyboard_string=string_lettersdigits(keyboard_string)
if fade=1 keyboard_string=global.name
draw_text_transformed(400-draw_x,300-draw_y,"ENTER SECRET ALIAS:#"+string(keyboard_string)+"###GAME BY CACTUS#MUSIC BY AARON KURTZ##WARNING:#DON'T TOUCH BORDERS!#ENEMIES PUSH YOU!",2,2,0)
} 
if stage=1
{
draw_text_transformed(400-draw_x,200-draw_y,"THIS GAME REQUIRES A DECENT GRAPHICS#CARD, IF THE GAME DOES NOT WORK FOR YOU#TRY LOWERING THE GRAPHICS SETTINGS BELLOW!##NOTE:MAXIMUM SETTINGS RECOMMENDED IF POSSIBLE!",2,2,0)
if active=1 x=mouse_x
if x<200 x=200
if x>600 x=600
global.scale=0.1+((x-200)*(1/400))*0.9
draw_sprite_ext(barspr,0,400+draw_x,400+draw_y,2,2,0,c_white,1)
draw_sprite_ext(sprite_index,0,x+draw_x,400+draw_y,2,2,0,c_white,1)
}
if start>-4 start-=0.1 else start=0
draw_set_blend_mode(bm_add)
draw_sprite_tiled_ext(scanlines,0,0,start,1,1,c_gray,1)
draw_circle_color(400,300,700,make_color_hsv(0,0,50),c_black,0)
draw_set_blend_mode(bm_subtract)
draw_circle_color(400,300,700,c_black,make_color_hsv(0,0,85),0)
draw_set_blend_mode(bm_normal)
draw_set_alpha(1)
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
draw_set_alpha(0.01)
draw_set_color(c_black)
repeat (120)
{
draw_rectangle(0,0,800,600,0)
sleep(10)
screen_refresh()
}
sleep(100)
game_end()
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if stage=0 and fade=0
{
if string_length(keyboard_string)>3 
{
global.name=keyboard_string
fade=1
}
exit
}
my_file=file_text_open_write("seizurefile")
file_text_write_string(my_file,global.name)
file_text_writeln(my_file)
file_text_write_string(my_file,string(global.highscore))
file_text_writeln(my_file)
file_text_write_string(my_file,string(global.scale))
file_text_close(my_file)
draw_set_alpha(0.01)
draw_set_color(c_black)
repeat (120)
{
draw_rectangle(0,0,800,600,0)
sleep(10)
screen_refresh()
}
sleep(100)
draw_set_alpha(1)
room_goto_next()
// --- end code ---
