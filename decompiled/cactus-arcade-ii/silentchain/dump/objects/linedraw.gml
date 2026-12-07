// object linedraw (index 8)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
h=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
/*draw_set_blend_mode(bm_subtract)
draw_rectangle_color(0,0,641,480,make_color_hsv(h,255,255-(gameplay.alpha*255)),make_color_hsv(h,255,255-(gameplay.alpha*255)),make_color_hsv(255-h,255,200-(gameplay.alpha*255)),make_color_hsv(255-h,255,255-(gameplay.alpha*255)),0)
draw_set_blend_mode(bm_normal)
h+=0.1 if h>255 h=0*/
draw_set_color(make_color_hsv(color_get_hue(global.the_lcol),random(255),255))
with player_piece
{
if instance_exists(target) and target>0
{
if size<target.size
{
if size<0.1 draw_set_alpha(size*10)
}
else
{
if target.size<0.1 draw_set_alpha(target.size*10)
}
draw_line(x,y,target.x,target.y)
draw_set_alpha(1)
}
}
draw_set_blend_mode(bm_subtract)
draw_circle_color(320,240,480+random(10),c_black,c_dkgray,0)
draw_set_blend_mode(bm_normal)
// --- end code ---
