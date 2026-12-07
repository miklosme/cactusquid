// object password_generator (index 30)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
first=1+floor(random(9))
second=1+floor(random(9))
third=1+floor(random(9))
fourth=1+floor(random(9))
my_number=string(first)+string(second)+string(third)+string(fourth)
object6.number=my_number
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_halign(fa_center)
draw_set_font(font1)
if global.colors=0 draw_set_color(global.color) else draw_set_color(c_white)
draw_set_alpha(0.5+random(0.5))
draw_text(x,y,string(my_number))
draw_set_alpha(1)
// --- end code ---
