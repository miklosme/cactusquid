// object atmosphere (index 2)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alpha=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
//draw_set_blend_mode(bm_add)
//draw_circle_color(512,320,1400+random(100),make_color_hsv(0,0,64),c_black,0)
draw_set_color(c_black)
if mouse_x<48 display_mouse_set(48,display_mouse_get_y())
if mouse_x>976 display_mouse_set(976,display_mouse_get_y())
if mouse_y>480 display_mouse_set(display_mouse_get_x(),480)
if mouse_y<200 display_mouse_set(display_mouse_get_x(),200)
draw_rectangle(32,480,992,736,0)
draw_set_color(c_gray)
draw_rectangle(32,480,992,736,1)
draw_set_color(c_black)
draw_triangle(mouse_x-16,481,mouse_x,mouse_y,mouse_x+16,481,0)
draw_set_color(c_gray)
draw_line(mouse_x-16,480,mouse_x,mouse_y)
draw_line(mouse_x+16,480,mouse_x,mouse_y)
draw_set_font(font2)

draw_set_halign(fa_center)
draw_text(512,60,"CACTUS GAME ARCADE!")
draw_set_font(font1)
draw_set_color(make_color_hsv(0,0,100))
draw_text(512,157,"<  H  T  T  P  :  /  /  W  W  W  .  C  A  C  T  U  S  -  S  O  F  T  .  C  O  .  N  R  /  >")
draw_set_halign(fa_left)

draw_set_blend_mode(bm_subtract)
draw_circle_color(512,320,1400+random(100),c_black,make_color_hsv(0,0,64),0)
draw_set_blend_mode(bm_normal)
// --- end code ---

// ===== EVENT: keypress F4 (type=9, subtype=115) =====
// --- code action ---
if keyboard_check(vk_alt) game_end()
// --- end code ---
