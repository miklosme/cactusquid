// object player_select (index 57)
// sprite: players_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_dir1=90
my_dir2=90
select=0
selected=0
change=0
first=0
v1=0
v2=255/2
instance_create(320,362,details)
back=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if instance_exists(details) details.image_index=first
if first=1 details.image_blend=make_color_hsv(v1,255,255) else details.image_blend=make_color_hsv(v2,255,255)
if v1<255 v1+=1 else v1=0
if v2<255 v2+=1 else v2=0
if first=0
{
if change=0 and selected=0
{
if my_dir1>0 my_dir1-=3
if my_dir2<180 my_dir2+=3
}
if change=1 and selected=0
{
if my_dir1<45
{
my_dir1+=3
my_dir2-=3
}
else {change=0 first=1}
}
if selected=1
{
if my_dir1<90 
{
my_dir1+=3
my_dir2-=3
}
else {global.my_player=player1 instance_destroy() if back=0 instance_create(x,y,map) else {my_id=instance_create(24,6,face) my_id.visible=1 my_id=instance_create(288,216,title) my_id.visible=1}}
}
draw_sprite_ext(sprite_index,1,800+lengthdir_x(380,my_dir2),0,image_xscale,image_yscale,image_angle,make_color_hsv(v1,255,255),image_alpha)
draw_sprite_ext(sprite_index,0,-160+lengthdir_x(380,my_dir1),0,image_xscale,image_yscale,image_angle,make_color_hsv(v2,255,255),image_alpha)
}

if first=1
{
if change=0 and selected=0
{
if my_dir1>0 my_dir1-=3
if my_dir2<180 my_dir2+=3
}
if change=1 and selected=0
{
if my_dir1<45
{
my_dir1+=3
my_dir2-=3
}
else {change=0 first=0}
}
if selected=1
{
if my_dir1<90 
{
my_dir1+=3
my_dir2-=3
}
else {global.my_player=player2 instance_destroy() if back=0 instance_create(x,y,map) else {my_id=instance_create(24,6,face) my_id.visible=1 my_id=instance_create(288,216,title) my_id.visible=1}}
}
draw_sprite_ext(sprite_index,0,-160+lengthdir_x(380,my_dir1),0,image_xscale,image_yscale,image_angle,make_color_hsv(v2,255,255),image_alpha)
draw_sprite_ext(sprite_index,1,800+lengthdir_x(380,my_dir2),0,image_xscale,image_yscale,image_angle,make_color_hsv(v1,255,255),image_alpha)
}
// --- end code ---

// ===== EVENT: keypress right (type=9, subtype=39) =====
// --- code action ---
if my_dir1>0 exit
change=1
sound_play(select_snd)
// --- end code ---

// ===== EVENT: keypress left (type=9, subtype=37) =====
// --- code action ---
if my_dir1>0 exit
change=1
sound_play(select_snd)
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
if change=0 and selected=0 {selected=1 back=1 sound_play(enter_snd) details.on=1}
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if change=0 and selected=0 {selected=1 sound_play(enter_snd) details.on=1}
// --- end code ---
