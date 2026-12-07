// object color_adjust (index 63)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_i=instance_create(x-100,y,tap)
my_i.target=id
bw=0
// --- end code ---

// ===== EVENT: mouse global_right_pressed (type=6, subtype=54) =====
// --- code action ---
if global.colors=0 and bw=0 {global.colors=1 global.color=c_white exit} 
if global.colors=1 and bw=0 {bw=1 global.color=c_white global.colors=0 exit} 
if global.colors=0 and bw=1 {global.colors=0 bw=0 exit}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if global.colors=0 and bw=0 global.color=make_color_hsv(255/2+(x-my_i.x)*(2.55/2),255,255)
if global.colors=0 draw_set_color(global.color) else draw_set_color(c_white)
draw_set_alpha(0.5+random(0.5))
draw_rectangle(x-100,y-5,x+100,y+5,1)
draw_set_font(font3)
draw_text(x-90,y+30,"<COLOR>##LEFT MOUSE = ADJUST#RIGHT MOUSE = ONE COLOR/COLORS/B&W#ENTER = SAVE AND EXIT")
// --- end code ---
