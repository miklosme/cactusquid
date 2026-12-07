// object objSandwich (index 17)
// sprite: sprBread
// mask: -1
// parent: -100
// solid=1 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=merge_color(c_olive,c_maroon,0.4)
image_xscale=20
image_yscale=480/32
background_color=make_color_hsv(random(255),150,100)
color=make_color_hsv(random(255),150,200)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
draw_set_color(color)
draw_set_halign(fa_center)
draw_set_valign(fa_top)
draw_set_font(font1)
draw_text_transformed(room_width/2,24,global.name,4,4,0)
// --- end code ---
