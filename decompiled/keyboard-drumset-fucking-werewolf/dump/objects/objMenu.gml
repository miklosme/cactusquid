// object objMenu (index 56)
// sprite: sprTitle
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
option[0]="GAME START"
option[1]="CONTROLS"
option[2]="CREDITS"
option[3]="QUIT"

controls="ARROW KEYS - MOVE#Z - PRIMARY ACTION#X - SECONDARY ACTION"

credits="MUSIC BY#FUCKING WEREWOLF ASSO##GRAPHICS BY#D.W (FUCKING WEREWOLF)##PROGRAMMING BY#CACTUS##SOUNDS BY#GBSR##http://fwamusic.bandcamp.com/#http://cactusquid.com/#http://soundcloud.com/gbsr"

select=0

level=0

alpha1=9
alpha2=1
alpha3=0
fade=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---

draw_set_font(fntTitleScreen)
draw_set_halign(fa_center)
if level=0 {
i=0
if alpha1>0 {
alpha1-=0.05
draw_set_alpha(1-alpha1)
}
repeat (4) {
draw_set_color(c_white)
draw_text_transformed(room_width/2-2,room_height/2+48+32*i,option[i],2,2,0)
draw_text_transformed(room_width/2+2,room_height/2+48+32*i,option[i],2,2,0)
draw_text_transformed(room_width/2,room_height/2-2+48+32*i,option[i],2,2,0)
draw_text_transformed(room_width/2,room_height/2+2+48+32*i,option[i],2,2,0)
if select=i draw_set_color(c_red) else draw_set_color(c_black)
draw_text_transformed(room_width/2,room_height/2+48+32*i,option[i],2,2,0)
i+=1
}
draw_set_alpha(1)

/*if alpha1>0 {
draw_set_alpha(alpha1)
draw_set_color(c_black)
draw_rectangle(0,0,room_width,room_height,0)
draw_set_alpha(1)
alpha1-=0.05
}*/


if alpha2>0 {
alpha2-=0.025
}
d3d_set_fog(1,c_white,0,0)
draw_sprite_ext(sprite_index,image_index,x-3,y,image_xscale,image_yscale,image_angle,c_white,1-alpha2)
draw_sprite_ext(sprite_index,image_index,x+3,y,image_xscale,image_yscale,image_angle,c_white,1-alpha2)
draw_sprite_ext(sprite_index,image_index,x,y-3,image_xscale,image_yscale,image_angle,c_white,1-alpha2)
draw_sprite_ext(sprite_index,image_index,x,y+3,image_xscale,image_yscale,image_angle,c_white,1-alpha2)
d3d_set_fog(0,0,0,0)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,1-alpha2)

}

draw_set_color(c_white)
if level=1 {
draw_text_transformed(room_width/2-2,room_height/2-48,controls,2,2,0)
}

if level=2 {
draw_text_transformed(room_width/2-2,room_height/2-224,credits,2,2,0)
}

/*if alpha2>0 {
draw_set_alpha(alpha2)
draw_set_color(c_black)
draw_rectangle(0,0,room_width,room_height,0)
draw_set_alpha(1)
alpha2-=0.05
}*/

if fade=1 {
if alpha3<1 alpha3+=0.05 else {
fade=0
if level=0 {
if select=0 {sound_stop(sndIntroMusic) room=level1intro}
if select=1 level=1
if select=2 level=2
if select=3 game_end()
} else {level=0 select=0}
}
} else {
if alpha3>0 alpha3-=0.05
}

draw_set_alpha(alpha3)
draw_set_color(c_black)
draw_rectangle(0,0,room_width,room_height,0)
draw_set_alpha(1)
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if fade=0 fade=1
sound_play(sndMenuSelect)
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
if fade>0 exit
select+=1 if select>3 select=0
sound_play(sndMenu1)
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if fade>0 exit
select-=1 if select<0 select=3
sound_play(sndMenu1)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if fade=1 exit
fade=1
sound_play(sndMenuSelect)
// --- end code ---
