// object credits (index 13)
// sprite: smallcircle
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
sprite_index=credits_spr
image_speed=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_fog(0,0,0,0)
draw_set_color(make_color_hsv(0,0,150+random(75)))
draw_set_alpha(0.7+random(0.3))
if image_index<1
{
d3d_transform_set_identity()
d3d_transform_add_translation(x-1,y,1)
draw_set_halign(fa_center)
draw_set_font(font3)
draw_text_transformed(0,0,"game by#CACTUS",0.025,0.025,-90)
d3d_transform_set_identity()
}
if image_index=1
{
d3d_transform_set_identity()
d3d_transform_add_translation(x-2,y,1)
draw_set_halign(fa_center)
draw_set_font(font3)
draw_text_transformed(0,0,"    graphics by#CACTUS & COW",0.025,0.025,-90)
d3d_transform_set_identity()
}
if image_index=2
{
d3d_transform_set_identity()
d3d_transform_add_translation(x-4,y,1)
draw_set_halign(fa_center)
draw_set_font(font3)
draw_text_transformed(0,0,"    music by#AARON KURTZ",0.025,0.025,-90)
d3d_transform_set_identity()
}
if image_index=3
{
d3d_transform_set_identity()
d3d_transform_add_translation(x-4,y,1)
draw_set_halign(fa_center)
draw_set_font(font3)
draw_text_transformed(0,0,"idea by#  CACTUS",0.025,0.025,-90)
d3d_transform_set_identity()
}
if image_index=4
{
d3d_transform_set_identity()
d3d_transform_add_translation(x-6,y,1)
draw_set_halign(fa_center)
draw_set_font(font3)
draw_text_transformed(0,0,"       thanks to#INDEPENDENT GAMING",0.025,0.025,-90)
d3d_transform_set_identity()
}
if image_index=5
{
d3d_transform_set_identity()
d3d_transform_add_translation(x-4,y,1)
draw_set_halign(fa_center)
draw_set_font(font3)
draw_text_transformed(0,0,"thanks to#  TIGSOURCE",0.025,0.025,-90)
d3d_transform_set_identity()
}
if image_index=6
{
d3d_transform_set_identity()
d3d_transform_add_translation(x-4,y,1)
draw_set_halign(fa_center)
draw_set_font(font3)
draw_text_transformed(0,0,"  thanks to#POPPENKAST",0.025,0.025,-90)
d3d_transform_set_identity()
}
if image_index=7
{
d3d_transform_set_identity()
d3d_transform_add_translation(x-4,y,1)
draw_set_halign(fa_center)
draw_set_font(font3)
draw_text_transformed(0,0,"     thanks to# EO",0.025,0.025,-90)
d3d_transform_set_identity()
}
if image_index=8
{
d3d_transform_set_identity()
d3d_transform_add_translation(x-5,y,1)
draw_set_halign(fa_center)
draw_set_font(font3)
draw_text_transformed(0,0,"       thanks to#YOU FOR PLAYING",0.025,0.025,-90)
d3d_transform_set_identity()
}
if image_index=9
{
d3d_transform_set_identity()
d3d_transform_add_translation(x-5,y+3,1)
draw_set_halign(fa_center)
draw_set_font(font3)
draw_text_transformed(0,0,"CACTUS-SOFT.CO.NR",0.025,0.025,-90)
d3d_transform_set_identity()
}
draw_set_alpha(1)
// --- end code ---
