// object map (index 49)
// sprite: map_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if global.finished_thailand=1 and global.finished_china=1 and global.finished_korea=1 {with menu_bg instance_destroy() instance_create(x,y,end_credits) instance_destroy() exit}
x=room_width/2
y=room_height/2
select=0
my_dir=0
my_dir2=90
selected=0
if global.finished_thailand=0 {select=0 exit}
if global.finished_korea=0 {select=1 exit}
if global.finished_china=0 {select=2 exit}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
x=-320+lengthdir_x(640,my_dir2)

if my_dir2>0 and selected=0 my_dir2-=1
if my_dir2<180 and selected=1 my_dir2+=3
if my_dir2>=180 {instance_destroy() if global.level=-1 {instance_create(320,240,player_select)} else {instance_create(320,240,new_area)}}
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
amount=0.5+lengthdir_x(0.5,my_dir)
my_dir+=8

if global.finished_thailand=1 draw_sprite_ext(thailand_spr,0,x,y,image_xscale,image_yscale,image_angle,merge_color(c_green,c_lime,amount),image_alpha)
if global.finished_korea=1 draw_sprite_ext(korea_spr,0,x,y,image_xscale,image_yscale,image_angle,merge_color(c_green,c_lime,amount),image_alpha)
if global.finished_china=1 draw_sprite_ext(china_spr,0,x,y,image_xscale,image_yscale,image_angle,merge_color(c_green,c_lime,amount),image_alpha)
if select=0 draw_sprite_ext(thailand_spr,0,x,y,image_xscale,image_yscale,image_angle,merge_color(c_white,c_red,amount),image_alpha)
if select=1 draw_sprite_ext(korea_spr,0,x,y,image_xscale,image_yscale,image_angle,merge_color(c_white,c_red,amount),image_alpha)
if select=2 draw_sprite_ext(china_spr,0,x,y,image_xscale,image_yscale,image_angle,merge_color(c_white,c_red,amount),image_alpha)
if select=0 draw_sprite_ext(thailand_name,0,x,y,image_xscale,image_yscale,image_angle,c_white,image_alpha)
if select=1 draw_sprite_ext(korea_name,0,x,y,image_xscale,image_yscale,image_angle,c_white,image_alpha)
if select=2 draw_sprite_ext(china_name,0,x,y,image_xscale,image_yscale,image_angle,c_white,image_alpha)
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
if selected=1 exit
sound_play(select_snd)
if select=0
{
if global.finished_china=0 {select=2 exit}
if global.finished_korea=0 {select=1 exit}
}
if select=1
{
if global.finished_thailand=0 {select=0 exit}
if global.finished_china=0 {select=2 exit}
}
if select=2
{
if global.finished_korea=0 {select=1 exit}
if global.finished_thailand=0 {select=0 exit}
}
// --- end code ---

// ===== EVENT: keypress right (type=9, subtype=39) =====
// --- code action ---
if selected=1 exit
sound_play(select_snd)
if select=0
{
if global.finished_korea=0 {select=1 exit}
if global.finished_china=0 {select=2 exit}
}
if select=1
{
if global.finished_china=0 {select=2 exit}
if global.finished_thailand=0 {select=0 exit}
}
if select=2
{
if global.finished_thailand=0 {select=0 exit}
if global.finished_korea=0 {select=1 exit}
}
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if selected=1 exit
sound_play(select_snd)
if select=0
{
if global.finished_korea=0 {select=1 exit}
if global.finished_china=0 {select=2 exit}
}
if select=1
{
if global.finished_china=0 {select=2 exit}
if global.finished_thailand=0 {select=0 exit}
}
if select=2
{
if global.finished_thailand=0 {select=0 exit}
if global.finished_korea=0 {select=1 exit}
}
// --- end code ---

// ===== EVENT: keypress left (type=9, subtype=37) =====
// --- code action ---
if selected=1 exit
sound_play(select_snd)
if select=0
{
if global.finished_china=0 {select=2 exit}
if global.finished_korea=0 {select=1 exit}
}
if select=1
{
if global.finished_thailand=0 {select=0 exit}
if global.finished_china=0 {select=2 exit}
}
if select=2
{
if global.finished_korea=0 {select=1 exit}
if global.finished_thailand=0 {select=0 exit}
}
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
if selected=0
{
selected=1
sound_play(enter_snd)
global.level=-1
}
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if selected=0
{
selected=1
sound_play(enter_snd)
global.level=select
with menu_bg instance_destroy()
}
// --- end code ---
