// object objMessage (index 12)
// sprite: sprFloor
// mask: sprMessageMask
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=135
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---

// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_xscale=string_width(my_text)*(1/16)
image_yscale=string_height(my_text)*(1/16)
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_color(c_white)
if x<string_width(my_text)*0.5+32 x=string_width(my_text)*0.5+32
while !place_free(x,y) y+=4
if x>room_width-string_width(my_text)*0.5-32 x=room_width-string_width(my_text)*0.5-32
draw_text(x,y,my_text)
// --- end code ---
