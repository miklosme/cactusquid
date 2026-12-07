// object objTitleScreen (index 70)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
global.wait=3
on=0
flash=0
alarm[0]=100+random(100)
background_color=make_color_hsv(random(255),100,120-random(50))

font_replace(font0,"System",32,0,0,0,255)
font_replace(font4,"System",16,0,0,0,255)
font_replace(font2,"System",40,0,0,0,255)
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
on=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
alarm[0]=100+random(100)
on=1
alarm[1]=20+random(30)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if round(random(30))=2 {
background_color=make_color_hsv(random(255),100,120-random(50))
background_blend[0]=merge_color(c_white,background_color,0.3)
background_blend[1]=merge_color(c_white,background_color,0.3)
background_blend[2]=merge_color(c_white,background_color,0.3)
}
/*if on=1 flash=random(50) else flash=0
i=0
repeat (24) {
draw_set_color(make_color_hsv(0+random(flash),128*on,120+random(flash*2)))
draw_rectangle(0,10+i*20,room_width,10+i*20+10,0)
i+=1
}*/
draw_set_font(font3)
draw_set_color(c_black)
draw_rectangle(64,48,room_width-64,128,0)
draw_set_color(c_dkgray)
draw_set_halign(fa_center)
draw_text(500,24,"NORRLAND")
draw_set_color(make_color_hsv(random(255),random(150),200-random(flash*2)))
draw_text(512,24,"NORRLAND")
draw_set_halign(fa_left)
/*x-=image_xscale
image_blend=c_black
draw_snap()
image_blend=make_color_hsv(0,0,200)
x+=image_xscale
draw_snap()*/
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
room_goto_next()
// --- end code ---
