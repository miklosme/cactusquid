// object title_obj (index 18)
// sprite: sprite18
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(player)
{
if point_distance(x,y,-300,-200)<10 instance_destroy()
motion_add(point_direction(x,y,-300,-200),0.2)
if speed>5 exit
}
else
{
motion_add(point_direction(x,y,400,128),point_distance(x,y,400,128)*0.02)
if speed>1+point_distance(x,y,400,128)*0.1 speed=1+point_distance(x,y,400,128)*0.1
}
image_angle=-hspeed*4
image_blend=background_color
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
draw_set_color(c_black)
draw_text_transformed(x,y+60-1,"HIGHSCORE: "+string(global.highscore),2,2,image_angle)
draw_text_transformed(x,y+60+1,"HIGHSCORE: "+string(global.highscore),2,2,image_angle)
draw_text_transformed(x-1,y+60,"HIGHSCORE: "+string(global.highscore),2,2,image_angle)
draw_text_transformed(x+1,y+60,"HIGHSCORE: "+string(global.highscore),2,2,image_angle)
draw_set_color(background_color)
draw_text_transformed(x,y+60,"HIGHSCORE: "+string(global.highscore),2,2,image_angle)
// --- end code ---
