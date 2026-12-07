// object president (index 35)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_dir=0
on=0
sprite_index=screen_spr
bg_dir=0
z=0
state=0
zspeed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
bg_dir+=2
if state<2 or z<-400 background_color=make_color_hsv(0,0,7+lengthdir_x(7,bg_dir)) else {player.draw_x=-0.1+random(0.2) player.draw_y=-0.1+random(0.2) player.draw_z=-0.1+random(0.2) background_color=merge_color(c_black,make_color_hsv(0,0,14),random(1)) player.dist=300-random(200)}
if state>=1
{
if my_dir>-180 {my_dir-=2 exit}
}
if state=2
{
sprite_index=facetalk5
}
if state=3
{
zspeed-=0.1
if z>-2000 z+=zspeed else {sound_stop(loadscream1) sound_stop(loadscream2) sound_stop(hurtscream)}
sound_volume(loadscream1,1+z*0.0005)
sound_volume(loadscream2,1+z*0.0005)
sound_volume(hurtscream,1+z*0.0005)
}
// --- end code ---

// ===== EVENT: other room_end (type=7, subtype=5) =====
// --- code action ---
sound_stop(loadscream1)
sound_stop(loadscream2)
sound_stop(hurtscream)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_lighting(1)
d3d_light_define_point(1,x-100,y-100,220,150,c_white)
d3d_light_enable(1,1)
d3d_light_define_point(2,x-100,y+100,220,150,c_white)
d3d_light_enable(2,1)
draw_set_color(c_gray)
d3d_transform_set_identity()
d3d_transform_add_rotation_z(my_dir)
d3d_transform_add_translation(x,y,0)
d3d_draw_block(-1,-1,200,1,1,1000,-1,1,1) //line/chord
d3d_draw_block(-20,-20,z+160,20,20,z+200,-1,1,1)//head
d3d_draw_block(-4,-4,z+152,4,4,z+160,-1,1,1)//neck
d3d_draw_block(-10,-12,z+100,10,12,z+152,-1,1,1)//body
d3d_draw_block(-11,-13,z+140,11,13,z+150,-1,1,1)
d3d_draw_block(-11,-13,z+110,11,13,z+120,-1,1,1)
d3d_draw_block(8,-13.5,z+120,17,-1,z+140,-1,1,1)
d3d_draw_block(8,1,z+120,17,13.5,z+140,-1,1,1)
d3d_draw_block(-4,-10,z+40,4,-2,z+100,-1,1,1)
d3d_draw_block(-4,2,z+40,4,10,z+100,-1,1,1)
draw_set_color(make_color_hsv(0,0,255-random(30)))
d3d_set_lighting(0)
d3d_set_fog(0,0,0,0)
d3d_draw_wall(20.5,-20,z+200,20.5,20,z+160,sprite_get_texture(sprite_index,image_index),1,1)
d3d_draw_wall(17.5,-13.5,z+140,17.5,-1,z+120,sprite_get_texture(sprite_index,image_index),1,1)
d3d_draw_wall(17.5,1,z+140,17.5,13.5,z+120,sprite_get_texture(sprite_index,image_index),1,1)
d3d_transform_set_identity()
// --- end code ---
