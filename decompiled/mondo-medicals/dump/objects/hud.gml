// object hud (index 3)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-4 persistent=0

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_lighting(0)
d3d_set_fog(0,c_black,0,0)
if player.dist1>45 image_blend=make_color_hsv(0,0,player.dist1-45) else image_blend=c_black
d3d_set_projection_ortho(0,0,320,240,0)
texture_set_interpolation(1)
draw_sprite_ext(hudspr,0,0+player.draw_x*10,0+player.draw_y*10,1,1,0,image_blend,image_alpha)

with preacher_npc
{
if sprite_index=spr2
{
draw_set_font(font0)
draw_set_halign(fa_center)
draw_text_transformed(160+player.draw_x*10,45+player.draw_y*10,line[text],1,1,1)
}
}
texture_set_interpolation(0)
// --- end code ---
