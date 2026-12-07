// object objLoud (index 12)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if x>room_width and hspeed>0 instance_destroy()
if y<-width and hspeed<0 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c_dkgray)
draw_text_transformed(round(x*(1/6))*6,y,my_text,18,9,0)
// --- end code ---
