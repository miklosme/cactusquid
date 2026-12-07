// object calibration (index 61)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_i=instance_create(x-100,y,tap)
my_i.target=id
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
global.sensitivity=20+(my_i.x-my_i.start_x)/10
if global.colors=0 draw_set_color(global.color) else draw_set_color(c_white)
draw_set_alpha(0.5+random(0.5))
draw_rectangle(x-100,y-5,x+100,y+5,1)
draw_set_font(font3)
draw_text(x-90,y+30,"<CALIBRATION>##LEFT MOUSE = ADJUST#RIGHT MOUSE = MOVE#ENTER = SAVE AND EXIT")
// --- end code ---
