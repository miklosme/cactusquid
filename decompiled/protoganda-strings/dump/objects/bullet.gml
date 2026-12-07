// object bullet (index 2)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=0.5
image_yscale=0.5
image_blend=c_green
if instance_number(bullet)>250 instance_destroy()
life=200
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if speed<=gravity and friction>0
{
if relative=1 direction+=angle2 else direction=angle2
if target=1 {if instance_exists(player) direction=point_direction(x,y,player.x,player.y) else direction=point_direction(x,y,160,400)}
speed=speed2
friction=0
}
if speed>maxspeed speed=maxspeed
if life>0 life-=1 else {instance_destroy() instance_create(x,y,miniexplosion)}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_shading(1)
d3d_set_hidden(0)
d3d_set_lighting(0)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,random(360),c_white,image_alpha)
draw_set_blend_mode(bm_add)
draw_circle_color(x,y,6,image_blend,c_black,0)
draw_set_blend_mode(bm_normal)
d3d_set_hidden(1)
// --- end code ---
