// object ripple (index 39)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if image_alpha>0 image_alpha-=0.025 else instance_destroy()
draw_set_color(make_color_hsv(0,random(255),255))
draw_circle(x,y,3+6*(1-image_alpha),1)
draw_set_color(c_white)
// --- end code ---
