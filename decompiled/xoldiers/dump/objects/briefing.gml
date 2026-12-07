// object briefing (index 23)
// sprite: sprGeneral
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
image_speed=0.1
image_blend=c_olive
letter=0
my_text=0
set_automatic_draw(1)
view_angle[0]=10
image_angle=-10
draw_set_halign(fa_left)
draw_set_valign(fa_top)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_my_sprite()
draw_set_color(c_green)
draw_rectangle(x-400,y+32.5,x+400,y+123.5,0)
draw_set_color(c_maroon)
draw_rectangle(x-400,y+32,x+400,y+124,0)
draw_set_color(c_ltgray)
draw_set_font(font0)
if letter<string_length(text[my_text]) letter+=0.5 else image_index=0
my_string=string_copy(text[my_text],1,floor(letter))
draw_text(x-150,y+36,my_string)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if my_text<texts {my_text+=1 letter=0} else {bgm_FadeVol(global.song2,0,1000) sleep(1000) bgm_Stop(global.song2) bgm_FadeVol(global.song2,1000,1) bgm_Play(global.song1,1) fade_screen() room_goto_next()}
// --- end code ---
