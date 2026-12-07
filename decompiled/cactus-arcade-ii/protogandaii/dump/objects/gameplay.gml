// object gameplay (index 6)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=99 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
bg_surf=surface_create(160,60)
surface_set_target(bg_surf)
draw_clear_alpha(c_black,0)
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
draw_clear_alpha(c_black,0)
if !instance_exists(player) {global.my_x=80 global.my_y=30 if dist<1 dist+=0.02} else {if dist>0 dist-=0.02}
if dist>0
{
repeat (3)
{
draw_set_color(c64_orange)
draw_triangle(global.my_x,global.my_y,global.my_x+lengthdir_x(dist*160,bg_dir-30*dist),global.my_y+lengthdir_y(dist*160,bg_dir-30*dist),global.my_x+lengthdir_x(dist*160,bg_dir+30*dist),global.my_y+lengthdir_y(dist*160,bg_dir+30*dist),0)
bg_dir+=120
}
}

if instance_exists(player)
{
if !keyboard_check(ord('Z'))
{
if keyboard_check(ord('X')) and player.mypower>0
{
random_set_seed(1+floor(player.charge*0.2))
if player.charge<200 draw_lighting(player.x,player.y,enemy.x,enemy.y)
player.charge+=1
draw_set_color(c64_brown)
draw_circle(player.x*0.25,player.y*0.125,player.charge*0.025,0)
if player.charge>200 player.charge=200
}
}
else {if keyboard_check(ord('X')) and player.mypower>0 {draw_set_color(c64_purple) draw_circle(player.x*0.25,player.y*0.125,5+random(2),0)}}
}
bg_dir+=3
surface_reset_target()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_surface_ext(bg_surf,0,0,4,8,0,c_white,1)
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
