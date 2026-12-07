// object disappearblock (index 23)
// sprite: sprite1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
height=12.5
scale=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
dist=point_distance(x+8,y+8,player.x,player.y)
if instance_exists(bullet) {my_id=instance_nearest(x,y,bullet) if point_distance(x+8,y+8,my_id.x,my_id.y)<dist dist=point_distance(x+8,y+8,my_id.x,my_id.y)}
if instance_exists(native) {my_id=instance_nearest(x,y,native) if point_distance(x+8,y+8,my_id.x,my_id.y)<dist dist=point_distance(x+8,y+8,my_id.x,my_id.y)} 
if dist<=80
{
height=-10+dist*0.5
}
else {if dist>90 height=30-(dist-90)*0.5 else height=30}
d3d_set_lighting(1)
d3d_light_define_point(1,x-10,y-10,height+10,9000000,c_white)
d3d_light_define_point(2,x+18,y-10,height+10,9000000,c_white)
d3d_light_enable(1,1)
d3d_light_enable(2,1)
d3d_light_enable(3,0)
draw_set_color(c_white)
if height>0 and scale>0 d3d_draw_block(x+0.2,y+0.2,0,x+15.8,y+15.8,height*scale,-1,1,1)
d3d_set_lighting(0)
// --- end code ---
