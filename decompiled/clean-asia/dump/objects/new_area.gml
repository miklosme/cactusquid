// object new_area (index 41)
// sprite: bg_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
fade_one=0
fade_two=1
fade_change=-1
x=320
y=240
alarm[0]=300
start=0
change=0
v=255
my_index=global.level
global.tries=2
global.elec=200
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
instance_create(320,240,sound_player)
instance_create(x,y,screen_shake)
instance_create(320,400,global.my_player)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
start=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if change=0 
{
jbfmod_set_master_volume(v)
if v>0 v-=1 else 
{
change=1 

if global.level=0 
{
jbfmod_load_song(1,"donttau_loop.xm")
jbfmod_play_song(1)
jbfmod_set_master_volume(180) 

start_x=70 
repeat 5
{
instance_create(start_x,-40,thai_bg)
start_x+=100
}
instance_create(x,y,thai_colour)
}
if global.level=1 
{
jbfmod_load_song(1,"where_loop.xm") 
jbfmod_play_song(1) 
jbfmod_set_master_volume(255) 

background_visible[0]=1
}
if global.level=2 
{
jbfmod_load_song(1,"idie_loop.xm") 
jbfmod_play_song(1) 
jbfmod_set_master_volume(255) 

instance_create(x,y,bg_lay)

}

}
}

if start=0
{
if fade_one<1 fade_one+=0.02
}
else
{
if fade_one>0 fade_one-=0.02 else instance_destroy()
}
if fade_two>=1 fade_change=-1
if fade_two<=0.6 fade_change=1
fade_two+=fade_change*0.01
image_alpha=fade_one
draw_my_sprite()
draw_sprite_ext(ekorea_spr,my_index,x,y,1,1,0,c_white,fade_two*fade_one)
// --- end code ---

// ===== EVENT: keypress F1 (type=9, subtype=112) =====
// --- code action ---
if global.tries<9 {sound_play(enter_snd) global.tries+=1}
// --- end code ---
