// object objSelector (index 0)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
quit=0
tex=-1
d3d_start()
dir=0
rot=0
my_dir=0
amount=100
color1=make_color_hsv(random(255),100,200)
background_color=color1
color2=make_color_hsv(random(255),100,200)
bgamount=0
index=0
sound_play(sndStart)
file[0]="adnauseam2.exe"
file[1]="blockon.exe"
file[2]="evac.exe"
file[3]="gamma4.exe"
file[4]="krebswelte.exe"
file[5]="kryzta.exe"
file[6]="norrland.exe"
file[7]="pingpong.exe"
file[8]="precision.exe"
file[9]="protogandaii.exe"
file[10]="retro4.exe"
file[11]="silentchain.exe"
file[12]="spacefuck.exe"
file[13]="stallionsinamerica.exe"
file[14]="stenchmechanics.exe"
file[15]="thisisinfinity.exe"
file[16]="ultramission.exe"
file[17]="xoldiers.exe"
game[0]="ad nauseam 2"
game[1]="blockon"
game[2]="evac"
game[3]="gamma 4"
game[4]="krebswelte"
game[5]="kryzta"
game[6]="norrland"
game[7]="ping pong"
game[8]="precision"
game[9]="protoganda II"
game[10]="retro 4"
game[11]="silent chain"
game[12]="space fuck"
game[13]="stallions#in america"
game[14]="stench#mechanics"
game[15]="this is#infinity"
game[16]="ultra mission"
game[17]="xoldiers"
controls[0]="CONTROLS:#-arrow keys#-z to shoot#-x to sweep"
controls[1]="CONTROLS:#-arrow keys#-mouse to design"
controls[2]="CONTROLS:#-arrow keys"
controls[3]="CONTROLS:#-space to shift"
controls[4]="CONTROLS:#-arrow keys#-z to jump#-x to shoot#-c to grenade"
controls[5]="CONTROLS:#-arrow keys#-z to explode"
controls[6]="CONTROLS:#-arrow keys#-z to interact#-x to reload"
controls[7]="CONTROLS:#-left to slow#-right to fast#-up to spin#-down to spin#-z to hit"
controls[8]="CONTROLS:#-arrow keys"
controls[9]="CONTROLS:#-arrow keys#-z to shoot#-x to charge"
controls[10]="CONTROLS:#-wasd to move#-lmb to shoot#-rmb to bomb"
controls[11]="CONTROLS:#-arrow keys#-z to shoot"
controls[12]="CONTROLS:#-arrow keys#-z to shoot#-x to tranform#-c to exit"
controls[13]="CONTROLS:#-wasd to move#-mouse to shoot"
controls[14]="CONTROLS:#-arrow keys#-z to shoot"
controls[15]="CONTROLS:#-wasd to move#-mouse to look"
controls[16]="CONTROLS:#-wasd to move#-lmb to shoot#-rmb to bomb"
controls[17]="CONTROLS:#-arrow keys#-z to shoot#-x to grenade"
game_y1=0
game_y2=0
wait=0
title_x=0
my_y=0
close_y=0
start=0
draw_exit=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if draw_exit>0 draw_exit-=1
d3d_set_projection(x+lengthdir_x(3,my_dir),y+90*amount,15+lengthdir_y(3,my_dir*1.2),x,y,10,0,0,1)
if amount>1 and wait=0 amount*=0.9 
if amount<=1 {
if my_y<1 {if my_y=0.5 sound_play(sndConnect) my_y+=0.025}
}
d3d_set_lighting(1)
d3d_light_define_point(1,x,y+150,10,1000,c_white)
d3d_light_define_point(2,x,y+150,100,1000,c_white)
bgamount=abs(dir)*(1/90)
background_color=merge_color(color1,color2,bgamount)
d3d_light_define_point(3,x-500,y+150,10,700,c_white)
d3d_light_define_point(4,x+500,y+150,10,700,c_white)
d3d_light_enable(1,1)
d3d_light_enable(2,1)
d3d_light_enable(3,1)
d3d_light_enable(4,1)
draw_set_color(merge_color(background_color,c_white,0.4))
d3d_transform_set_identity()
d3d_transform_add_rotation_z(dir)
d3d_transform_add_translation(x,y,10)
if wait=0 d3d_draw_block(-10,-10,-10,10,10,10,-1,1,1)
if wait=0 draw_set_color(merge_color(c_white,c_ltgray,random(0.5)))
d3d_set_lighting(0)
if abs(dir)>0 and wait=0 d3d_draw_wall(-10.1,-8,6,-10.1,8,-6,sprite_get_texture(sprThumbs,index-1),1,1)
if abs(dir)>0 and wait=0 d3d_draw_wall(10.1,8,6,10.1,-8,-6,sprite_get_texture(sprThumbs,index+1),1,1)
d3d_draw_wall(-8,10.1,6,8,10.1,-6,sprite_get_texture(sprThumbs,index),1,1)
d3d_transform_set_identity()

if my_y>0 {
d3d_transform_set_identity()
d3d_transform_add_rotation_z(my_dir)
d3d_transform_add_translation(x,y,10)
d3d_set_lighting(1)
draw_set_color(merge_color(background_color,c_white,0.4))
d3d_draw_block(-3,-3,40,3,3,40-40*my_y,-1,1,1)
d3d_draw_block(-3,-3,-40,3,3,-40+40*my_y,-1,1,1)
d3d_transform_set_identity()
d3d_set_lighting(0)
}

if rot=-1 {
if dir<90 {
dir+=5
} else {rot=0 dir=0 color1=color2 color2=make_color_hsv(random(255),100,200) index-=1}
}

if rot=1 {
if dir>-90 {
dir-=5
} else {rot=0 dir=0 color1=color2 color2=make_color_hsv(random(255),100,200) index+=1}
}
my_dir+=1

d3d_set_projection_ortho(0,0,room_width,room_height,0)
if dir=0 and amount<=1 and my_y>=1 {
if game_y1<1 game_y1+=0.05 else {if game_y2<1 game_y2+=0.05}
} else {
if game_y1>0 game_y1-=0.1 else {if game_y2>0 game_y2-=0.1}
}


draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_color(merge_color(background_color,c_black,0.6))
draw_set_font(font0)
if wait>0 {
wait-=1
if title_x<1 title_x+=0.025
} else {
if title_x>0 title_x-=0.05
}

if title_x>0 {
draw_set_font(font2)
draw_text_transformed(-512+1024*title_x+3,room_height/2+3,"CACTUS ARCADE 2.0",5,5,0)
}

draw_text_transformed(194,room_height+102-340*game_y1,game[index],3,3,0)
if draw_exit>0 draw_text_transformed(room_width/2+2,24+2,"PRESS ALT + F4 TO QUIT",2,2,0)
draw_set_halign(fa_left)
draw_set_font(font1)
draw_text_transformed(room_width-328,room_height+302-540*game_y2,controls[index],2,2,0)
draw_set_color(c_white)
draw_set_halign(fa_center)
draw_set_font(font0)
if title_x>0 {
draw_set_font(font2)
draw_text_transformed(room_width+512-1024*title_x,room_height/2,"CACTUS ARCADE 2.0",5,5,0)
}

draw_text_transformed(192,-100+340*game_y1,game[index],3,3,0)
if draw_exit>0 draw_text_transformed(room_width/2,24,"PRESS ALT + F4 TO QUIT",2,2,0)
draw_set_halign(fa_left)
draw_set_font(font1)

draw_text_transformed(room_width-330,-300+540*game_y2,controls[index],2,2,0)
draw_set_color(c_white)

draw_rectangle(0,0,room_width,8+close_y*240,0)
draw_rectangle(0,room_height-8-close_y*240,room_width,room_height+1,0)
draw_set_color(c_black)
draw_rectangle(0,-2,room_width,close_y*241,0)
draw_rectangle(0,room_height-close_y*241,room_width,room_height+2,0)
if start=1 {
if close_y<1.1 close_y+=0.05 else {if quit=0 {execute_program(working_directory+"\games\"+file[index],0,1) start=0} else game_end()}
} else {
if close_y>0 close_y-=0.05
}
// --- end code ---

// ===== EVENT: keypress F4 (type=9, subtype=115) =====
// --- code action ---
if keyboard_check(vk_alt) {
start=1
quit=1
}
// --- end code ---

// ===== EVENT: keypress right (type=9, subtype=39) =====
// --- code action ---
if wait>0 or game_y1<1 or game_y2<1 exit
if index<17 and rot=0 {sound_play(sndNext) rot=1}
// --- end code ---

// ===== EVENT: keypress left (type=9, subtype=37) =====
// --- code action ---
if wait>0 or game_y1<1 or game_y2<1 exit
if index>0 and rot=0 {sound_play(sndPrev) rot=-1}
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
draw_exit=100
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if wait>0 or game_y1<1 or game_y2<1 exit
start=1
sound_play(sndSelect)
// --- end code ---
