// object bubble (index 9)
// sprite: sprite3
// mask: -1
// parent: -100
// solid=0 visible=1 depth=100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
size=2+random(32)
vspeed=-(size*0.25)
if vspeed>-2 vspeed=-2
if vspeed<-8 vspeed=-8
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(make_color_hsv(color_get_hue(background_color),color_get_saturation(background_color)-random(gameplay.bass*25),180+random(gameplay.bass*55)))
draw_circle(x,y,size+gameplay.bass*2,1)
if y<-50 instance_destroy()
// --- end code ---
