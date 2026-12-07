// object transparentvert (index 44)
// sprite: spr_wall_vert
// mask: -1
// parent: -100
// solid=1 visible=1 depth=-5 persistent=0

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_lighting(1)
d3d_light_define_point(1,player.x,player.y,8,100000,c_white)
d3d_light_enable(1,1)
d3d_light_enable(2,0)
d3d_light_enable(3,0)
draw_set_color(c_gray)
draw_set_alpha(0.2)
if player.x>x d3d_draw_wall(x,y,0,x,y+32,16,-1,1,1) else d3d_draw_wall(x,y+32,0,x,y,16,-1,1,1)
draw_set_alpha(1)
d3d_set_lighting(0)
// --- end code ---
