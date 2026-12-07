// object credits (index 98)
// sprite: sprite80
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1000 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
set_highscore()
image_speed=0
h1=0
h2=0
my_dir=180
on=-1
alpha=0
v=255
on2=0
alpha2=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if on>-1 and on<2 and on2=0 {if my_dir=0 or my_dir=180 on+=1 alarm[0]=150}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if alpha<0.5 alpha+=0.01 else {if on=-1 {on=0 alarm[0]=150}}
draw_set_color(c_black)
draw_set_alpha(alpha)
draw_rectangle(0,0,640,480,0)
draw_set_alpha(1)
if h1<255 h1+=1 else h1=0
if h2<255 h2+=1 else h2=0
if on=0 {if my_dir>0 my_dir-=2}
if on=1 {if my_dir<180 my_dir+=2}
if on=2 {if my_dir>0 {my_dir-=2 v-=255/90 jbfmod_set_master_volume(v)} else {if alpha<1 alpha+=0.01 else room_restart()}}
if on>=1 and on<3 draw_sprite_ext(sprite_index,1,320,730+lengthdir_x(250,my_dir),1,1,0,make_color_hsv(h2,255,255),1)
if on<2 draw_sprite_ext(sprite_index,0,320,730-lengthdir_x(250,my_dir),1,1,0,make_color_hsv(h1,255,255),1)
if on2=1
{
if alpha2<1 alpha2+=0.01
draw_set_alpha(alpha2)
draw_rectangle(0,0,640,480,0)
draw_set_alpha(1)
if alpha2<1 {v-=255/100 jbfmod_set_master_volume(v)} else {room_restart()}
}
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if on<2 and on2=0 on2=1
// --- end code ---
