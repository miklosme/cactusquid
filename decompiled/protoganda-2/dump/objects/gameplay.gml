// object gameplay (index 6)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
bg_surf=surface_create(128,48)
surface_set_target(bg_surf)
draw_rectangle(0,0,128,48,0)
surface_reset_target()
r1=0
r2=48
color1=c_black
color2=c64_orange
dist=0
bg_dir=0
jbfmod_init(3,16)
jbfmod_load_song(1,"satan.mod")
jbfmod_play_song(1)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
surface_set_target(bg_surf)
draw_set_color(c_black)
draw_rectangle(0,0,128,48,0)
if !instance_exists(player) {global.my_x=64 global.my_y=24 if dist<1 dist+=0.02} else {if dist>0 dist-=0.02}
if dist>0
{
repeat (3)
{
draw_set_color(c64_orange)
draw_triangle(global.my_x,global.my_y,global.my_x+lengthdir_x(dist*128,bg_dir-30*dist),global.my_y+lengthdir_y(dist*128,bg_dir-30*dist),global.my_x+lengthdir_x(dist*128,bg_dir+30*dist),global.my_y+lengthdir_y(dist*128,bg_dir+30*dist),0)
bg_dir+=120
}
}
bg_dir+=3
surface_reset_target()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_surface_ext(bg_surf,0,0,5,10,0,c_white,1)
if !instance_exists(player)
{
draw_set_color(c64_red)
draw_set_font(font0)
draw_set_halign(fa_center)
draw_text_transformed(318,106,"PROTOGANDA II",4,12,0)
}
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
jbfmod_stop_song(1)
jbfmod_close()
sleep(300)
game_end()
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if !instance_exists(player) and !instance_exists(part)
{
global.level=1
sound_play(sound4)
instance_create(320,340,player)
instance_create(320,-340,enemy)

}
// --- end code ---
