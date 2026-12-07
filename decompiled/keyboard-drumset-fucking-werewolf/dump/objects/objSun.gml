// object objSun (index 16)
// sprite: sprSun
// mask: -1
// parent: -100
// solid=0 visible=1 depth=4 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
on=0
image_xscale=5
image_yscale=4
dir=0
image_speed=0.125
background=make_color_hsv(random(255),200,125)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_blend_mode(bm_subtract)
if on=0 draw_rectangle_color(0,0,room_width,room_height,c_white,c_white,c_black,c_black,0)
draw_set_blend_mode(bm_normal)
i=0
if on>0 {
on-=1
dir-=4
background_color=merge_color(c_white,c_lime,random(1))
background=make_color_hsv(random(255),200,125)
} else background_color=background
repeat (16) {
if on=0 color=merge_color(c_orange,c_red,random(1)) else color=merge_color(c_white,c_yellow,random(1))
draw_sprite_outline_ext(sprSunBeam,image_index+i,x,y,12,6,i*(360/16)+dir,color,1)
i+=1
}
image_blend=merge_color(c_white,c_lime,random(1))
draw_sprite_outline()
// --- end code ---
