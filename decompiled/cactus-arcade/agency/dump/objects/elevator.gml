// object elevator (index 32)
// sprite: sprite1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
dist=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c_gray)
d3d_draw_block(x,y,z,x+16,y+16,z+1,-1,1,1)
draw_set_color(c_white)
if dist<20 dist+=1 else dist=0
i=0
repeat (20)
{
alpha=random(400-(dist+i*20))*0.0025
if alpha>1 alpha=1
if alpha<0 alpha=0
draw_set_alpha(alpha)
d3d_draw_floor(x,y,z+1+dist+i*20,x+16,y+16,z+1+dist+i*20,sprite_get_texture(frame,0),1,1)
i+=1
}
draw_set_alpha(1)
draw_set_blend_mode(bm_add)
d3d_set_fog(0,0,0,0)
if player.x<x+15.5 d3d_draw_wall(x+0.5,y+0.5,z+1,x+0.5,y+15.5,z+12+random(1),sprite_get_texture(gradient,0),1,1)
if player.x>x+0.5 d3d_draw_wall(x+15.5,y+0.5,z+1,x+15.5,y+15.5,z+12+random(1),sprite_get_texture(gradient,0),1,1)
if player.y<y+15.5 d3d_draw_wall(x+0.5,y+0.5,z+1,x+15.5,y+0.5,z+12+random(1),sprite_get_texture(gradient,0),1,1)
if player.y>y+0.5 d3d_draw_wall(x+0.5,y+15.5,z+1,x+15.5,y+15.5,z+12+random(1),sprite_get_texture(gradient,0),1,1)
draw_set_blend_mode(bm_normal)
d3d_set_fog(1,background_color,0,400)
// --- end code ---
