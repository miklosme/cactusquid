// object big_bullet (index 16)
// sprite: sprite12
// mask: -1
// parent: bullet
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=0.01
image_yscale=0.01
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle+=speed
if image_xscale<scale {image_xscale+=0.01 image_yscale=image_xscale} else {if speed=0 {sound_play(sound6) if instance_exists(player) direction=point_direction(x,y,player.x,player.y) else direction=point_direction(x,y,160,400)} speed=3-scale*0.5}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_lighting(0)
d3d_set_hidden(0)
if speed>0 {image_xscale=scale-0.02+random(0.04) image_yscale=image_xscale}
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,0.5+random(0.25))
draw_set_blend_mode(bm_add)
draw_circle_color(x,y,1+29*image_xscale,c_red,c_black,0)
draw_circle_color(x-0.25,y-0.25,9*image_xscale,c_white,c_black,0)
draw_set_blend_mode(bm_normal)
d3d_set_hidden(1)
// --- end code ---
