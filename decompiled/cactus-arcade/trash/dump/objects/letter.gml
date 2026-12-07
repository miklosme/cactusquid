// object letter (index 21)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
angle=0
myletter=""
image_blend=make_color_hsv(random(255),random(150),255)
my_x=x
my_y=y
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
gravity_direction=90
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
angle+=hspeed*5
if round(random(4))=1 x+=-0.25+random(0.5) 
if round(random(4))=1 y+=-0.25+random(0.5)
if round(random(10))=1
{
my_x=x
}
if round(random(10))=1
{
my_y=y
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if round(random(3))>0 draw_set_font(font11) else draw_set_font(font12)
draw_set_color(c_red)
draw_set_valign(fa_center)
draw_set_halign(fa_center)
draw_text_transformed(my_x,my_y,myletter,1+random(speed*0.2),1+random(speed*0.2),angle)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if speed>0 exit
if introtext.count<string_length(introtext.mystring) {introtext.count=9999999}
gravity_direction=random(360)
gravity=0.1
alarm[0]=40
// --- end code ---
