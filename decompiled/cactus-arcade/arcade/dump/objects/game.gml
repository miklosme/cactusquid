// object game (index 1)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
scale=1
image_speed=0
image_alpha=1
v=0.5
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
x=round(global.my_x+my_x)
if mouse_x>x-128 and mouse_x<x+128 and mouse_y>y-96 and mouse_y<y+96 {if v<1 v+=0.01} else {if v>0.5 v-=0.01}
image_blend=make_color_hsv(0,0,255*v)
// --- end code ---

// ===== EVENT: mouse left_button (type=6, subtype=0) =====
// --- code action ---
if informer.reload>0 {mouse_clear(mb_left) exit}
informer.reload=70
atmosphere.alpha=1
draw_set_alpha(0.025)
draw_set_color(c_black)
repeat (100)
{
draw_rectangle(0,0,1024,768,0)
screen_refresh()
}
display_set_size(width,height)
draw_set_alpha(1)
execute_program(target,0,1)
informer.restart=1
mouse_clear(mb_left)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_fog(1,image_blend,0,0)
draw_sprite_ext(sprite_index,image_index,x-1,y-1,1,1,0,image_blend,image_alpha)
draw_sprite_ext(sprite_index,image_index,x+1,y-1,1,1,0,image_blend,image_alpha)
draw_sprite_ext(sprite_index,image_index,x-1,y+1,1,1,0,image_blend,image_alpha)
draw_sprite_ext(sprite_index,image_index,x+1,y+1,1,1,0,image_blend,image_alpha)
d3d_set_fog(0,0,0,0)
draw_sprite_ext(sprite_index,image_index,x,y,1,1,0,image_blend,image_alpha)
// --- end code ---
