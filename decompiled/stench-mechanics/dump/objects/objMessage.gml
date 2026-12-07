// object objMessage (index 29)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-9999 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
message=0
reload=10
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(make_color_hsv(0,50,195))
draw_rectangle(256,96,1024-256,256,0)
draw_set_halign(fa_center)
draw_set_color(c_white)
draw_set_font(font0)
draw_text_transformed(512,106,string_upper(my_text[message]),4,8,0)
draw_set_halign(fa_left)
if reload>0 reload-=1
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if reload>0 exit
if message<messages message+=1 else instance_destroy()
// --- end code ---
