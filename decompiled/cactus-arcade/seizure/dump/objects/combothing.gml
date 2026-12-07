// object combothing (index 42)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
scale=2
angle=-10+random(20)
anglespeed=-0.5+random(1)
image_alpha=1.25
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_font(font3)
draw_set_color(c_black)
draw_set_alpha(0.25)
draw_text_transformed(x,y-1,string(number)+"x",scale,scale,angle)
draw_text_transformed(x,y+1,string(number)+"x",scale,scale,angle)
draw_text_transformed(x-1,y,string(number)+"x",scale,scale,angle)
draw_text_transformed(x+1,y,string(number)+"x",scale,scale,angle)
draw_set_color(background_color)
draw_set_alpha(1)
draw_set_color(c_white)
draw_text_transformed(x,y,string(number)+"x",scale,scale,angle)
angle+=anglespeed
scale+=0.1
if image_alpha>0 image_alpha-=0.05 else instance_destroy()
// --- end code ---
