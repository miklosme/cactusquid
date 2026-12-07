// object menu (index 9)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_alpha=0.75
draw_x=0
draw_y=0
d3d_end()
global.start=0
sound_play(whitenoise)
alarm[0]=30
sprite_index=static
alpha=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
global.start=1
sound_loop(bgnoise)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
draw_x+=0.1-random(0.2)
draw_y+=0.1-random(0.2)
if round(random(20))=1 draw_x=0
if round(random(20))=1 draw_y=0
x=mouse_x+draw_x
y=mouse_y+draw_y
image_angle=draw_x
image_alpha=0.75+random(0.25)
// --- end code ---

// ===== EVENT: other room_end (type=7, subtype=5) =====
// --- code action ---
texture_set_interpolation(0)
sound_stop(bgnoise)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprCursor,0,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
draw_set_font(font1)
draw_set_halign(fa_center)
draw_text(160+draw_x,200+draw_y,"MONDO AGENCY")
if global.start=0 {texture_set_interpolation(0) draw_sprite_ext(sprite_index,image_index,0,0,5,5,0,c_white,1)}
texture_set_interpolation(1)
if global.start=2
{
draw_set_alpha(alpha)
if alpha<1 alpha+=0.025 else room_goto_next()
draw_set_color(c_black)
draw_rectangle(0,0,320,240,0)
draw_set_alpha(1)
draw_set_color(c_white)
}
draw_sprite(sprHUD,0,0,0)
draw_set_blend_mode(bm_add)
draw_circle_color(160,120,240+random(40),make_color_hsv(0,0,50),c_black,0)
draw_set_blend_mode(bm_subtract)
draw_circle_color(160,120,240+random(40),c_black,make_color_hsv(0,0,50),0)
draw_set_blend_mode(bm_normal)
repeat (1+random(2)) draw_sprite_ext(sprDust,random(8),random(320),random(240),0.2+random(0.3),0.2+random(0.3),random(360),c_white,0.2+random(0.5)*random(1))
// --- end code ---
