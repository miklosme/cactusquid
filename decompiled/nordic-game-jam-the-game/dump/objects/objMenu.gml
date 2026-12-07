// object objMenu (index 16)
// sprite: sprMenu
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_text="LUNCH MENU##-SANDWICHES#-SANDWICHES#-SANDWICHES#-SANDWICHES#-SANDWICHES"
background_color=make_color_hsv(random(255),150,100)
color=make_color_hsv(random(255),150,200)
wait=10
sound_loop(sndEat)
// --- end code ---

// ===== EVENT: mouse global_left_button (type=6, subtype=50) =====
// --- code action ---
if wait>0 exit
room_goto_next()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if wait>0 wait-=1
draw_sprite_ext(sprite_index,image_index,room_width*0.5,room_height*0.5,10,10,image_angle,color,image_alpha)
draw_set_font(font0)
draw_set_color(c_dkgray)
draw_set_halign(fa_center)
draw_text_transformed(room_width/2+2,room_height*0.342+2,string_upper(my_text),3,3,0)
draw_set_color(color)
draw_text_transformed(room_width/2,room_height*0.342,string_upper(my_text),3,3,0)
// --- end code ---
