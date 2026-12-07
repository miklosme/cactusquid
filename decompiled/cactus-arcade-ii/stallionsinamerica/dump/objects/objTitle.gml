// object objTitle (index 19)
// sprite: sprSplash
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.01
h=random(255)
image_blend=make_color_hsv(h,255,255)
h+=125
if h>255 h-=255
textcolor=make_color_hsv(h,255,255)
background_color=make_color_hsv(h,random(255),random(100))
background_blend[1]=make_color_hsv(random(255),random(50)*round(random(3)),255)
background_blend[0]=merge_color(background_blend[1],c_black,0.1)
image_index=1
init_states()
global.level=0
alpha=1
global.select=0
global.character=-1
global.difficulty=3
global.ammo=1000
// --- end code ---

// ===== EVENT: mouse global_right_pressed (type=6, subtype=54) =====
// --- code action ---
image_speed=0
image_index=0 
if global.difficulty=1 global.difficulty=3 else global.difficulty=1
sound_play(pickup)
// --- end code ---

// ===== EVENT: mouse global_left_pressed (type=6, subtype=53) =====
// --- code action ---
image_speed=0
sound_play(pickup)
if image_index>0 image_index=0 else room_goto_next()
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
image_speed=0
image_index=0
// --- end code ---

// ===== EVENT: other game_start (type=7, subtype=2) =====
// --- code action ---
bgm_Init()
global.titlesong=bgm_LoadMod("algar_-_min_comeback.xm")
global.song1=bgm_LoadMod("algar_-_five.xm")
global.song2=bgm_LoadMod("algar_-_gresh.xm")
global.song3=bgm_LoadMod("algar_-_dagos.xm")
global.endsong=bgm_LoadMod("algar_-_depp.xm")
bgm_Play(global.titlesong,1)
global.current=global.titlesong
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
draw_set_halign(fa_center)
draw_set_font(font0)
draw_set_color(textcolor)
if global.difficulty=3 text="NORMAL" else text="EASY" 
if image_index=0 draw_text_transformed(320,88,text,2,2,0)
if alpha>0
{
alpha-=0.05
draw_set_alpha(alpha)
draw_set_color(c_black)
draw_rectangle(view_xview[0]-1,view_yview[0]-1,view_xview[0]+641,view_yview[0]+321,0)
draw_set_alpha(1)
}
// --- end code ---

// ===== EVENT: keypress D (type=9, subtype=68) =====
// --- code action ---
if global.difficulty=1 global.difficulty=3 else global.difficulty=1
sound_play(pickup)
// --- end code ---

// ===== EVENT: keypress A (type=9, subtype=65) =====
// --- code action ---
if global.difficulty=1 global.difficulty=3 else global.difficulty=1
sound_play(pickup)
// --- end code ---

// ===== EVENT: keypress right (type=9, subtype=39) =====
// --- code action ---
if global.difficulty=1 global.difficulty=3 else global.difficulty=1
sound_play(pickup)
// --- end code ---

// ===== EVENT: keypress left (type=9, subtype=37) =====
// --- code action ---
if global.difficulty=1 global.difficulty=3 else global.difficulty=1
sound_play(pickup)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
sound_play(pickup)
room_goto_next()
// --- end code ---
