// object cursor (index 13)
// sprite: sprite13
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
x=mouse_x
y=mouse_y
image_angle+=2
image_blend=c_black
x+=2
y+=2
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
x-=2
y-=2
image_blend=make_color_hsv(color_get_hue(background_color),random(255),255)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
