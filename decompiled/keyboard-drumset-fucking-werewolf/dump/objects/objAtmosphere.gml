// object objAtmosphere (index 2)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
color1=background_color
color2=c_yellow
dir=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
background_color=merge_color(color1,color2,0.1+lengthdir_x(0.1,dir))
dir+=10

draw_set_blend_mode(bm_subtract)
if room=level5 draw_circle_color(room_width/2,view_yview[0]+view_hview[0]*0.5,room_width*0.75,c_black,c_gray,0) else draw_circle_color(room_width/2,room_height/2,room_width*0.75,c_black,c_gray,0)
draw_set_blend_mode(bm_normal)
// --- end code ---
