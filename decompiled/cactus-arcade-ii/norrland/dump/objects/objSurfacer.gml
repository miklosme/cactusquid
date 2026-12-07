// object objSurfacer (index 19)
// sprite: sprScanlines
// mask: -1
// parent: -100
// solid=0 visible=0 depth=-100 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
surf=surface_create(1024,room_height)
surface_set_target(surf)
draw_clear_alpha(c_black,0)
surface_reset_target()
set_automatic_draw(false)
my_x1=0
my_y1=0
my_x2=0
my_y2=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !surface_exists(surf) {
surf=surface_create(1024,room_height)
surface_set_target(surf)
draw_clear_alpha(c_black,0)
surface_reset_target()
}

texture_set_interpolation(false)
surface_set_target(surf)
draw_clear_alpha(c_black,0)
screen_redraw()
surface_reset_target()
last=image_index
if round(random(30))=2 my_x1=0
if round(random(30))=2 my_y1=0
if round(random(30))=2 my_x2=0
if round(random(30))=2 my_y2=0
my_x1+=-0.5+random(1)
my_y1+=-0.5+random(1)
my_x2+=-0.5+random(1)
my_y2+=-0.5+random(1)
while image_index=last image_index=random(10)
texture_set_interpolation(true)
draw_surface_ext(surf,my_y1,my_x1,1,1,0,merge_color(c_white,c_red,random(0.7)),0.5)
draw_surface_ext(surf,my_y2,my_x2,1,1,0,merge_color(c_white,c_lime,random(0.7)),0.5)
texture_set_interpolation(false)
draw_set_blend_mode(bm_subtract)
draw_circle_color(512,240,1024*(0.75-random(0.12)),c_black,merge_color(c_gray,c_ltgray,random(0.4)),0)
texture_set_interpolation(true)
draw_sprite_tiled_ext(sprite_index,image_index,0,0,1,1+random(1),c_white,1)
texture_set_interpolation(false)
draw_set_blend_mode(bm_normal)
draw_background(background1,0,0)
screen_refresh()
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
draw_set_alpha(0.025)
draw_set_color(c_black)
repeat (150) 
{
draw_rectangle(0,0,room_width,room_height,0)
screen_refresh()
sleep(25)
}
game_end()
// --- end code ---
