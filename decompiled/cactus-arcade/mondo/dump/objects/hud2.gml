// object hud2 (index 57)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-4 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
sprite_index=hud2spr
image_speed=0.2
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_lighting(0)
d3d_set_fog(0,c_black,0,0)
image_blend=make_color_hsv(0,0,preacher.dist1*2.55)
d3d_set_projection_ortho(0,0,320,240,0)
texture_set_interpolation(1)
draw_sprite_ext(hud2spr,image_index,0+preacher.draw_x*4,0+preacher.draw_y*4,1,1,0.5,image_blend,image_alpha)
with preacher
{
if on=1
{
draw_text_transformed(160+draw_x*10,180+draw_x*10,line[text],1,1,1)
}
}
texture_set_interpolation(0)
// --- end code ---
