// object objBackground1 (index 3)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_y=0
h1=0
h2=0
color1=c_gray
color2=c_black
dir=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
h1+=1
if h1>255 h1-=255
h2=h1+130
if h2>255 h2-=255
dir+=5
my_y+=0.75
draw_set_blend_mode(bm_subtract)
draw_rectangle_color(0,0,room_width,room_height,color1,color1,color2,color2,0)
draw_set_blend_mode(bm_normal)
draw_sprite_ext(sprBackground1,0,0,room_height+my_y,928/128,1200/128,0,merge_color(c_aqua,c_gray,0.5),1)
draw_sprite_ext(sprBackground1,1,0,room_height+my_y,928/128,1200/128,0,c_white,1)
/*
draw_sprite_outline_ext_width(sprBackground1,0,0,room_height+my_y,928/128,1200/128,0,merge_color(c_aqua,c_gray,0.5),2)
draw_sprite_outline_ext_width(sprBackground1,1,0,room_height+my_y,928/128,1200/128,0,c_white,2)
// --- end code ---
