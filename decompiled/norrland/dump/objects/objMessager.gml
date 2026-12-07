// object objMessager (index 43)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
color=make_color_hsv(random(255),100,120)
wait=150
start=10
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if start>0 start-=1
draw_set_color(color)
draw_rectangle(100,48,room_width-100,room_height-48,0)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_font(font2)
draw_set_color(c_black)
draw_text(room_width/2-5,room_height/2-5,global.text)
draw_set_color(c_white)
draw_text(room_width/2,room_height/2,global.text)
draw_set_font(font5)
draw_set_color(c_black)
draw_text(room_width/2-1,room_height*0.8,global.subtext)
draw_text(room_width/2+1,room_height*0.8,global.subtext)
draw_text(room_width/2,room_height*0.8-1,global.subtext)
draw_text(room_width/2,room_height*0.8+1,global.subtext)
draw_set_color(c_white)
draw_text(room_width/2,room_height*0.8,global.subtext)
if wait>0 wait-=1 else room_goto(global.my_room)
draw_set_valign(fa_top)
draw_set_halign(fa_left)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if start>0 exit
wait=0
// --- end code ---
