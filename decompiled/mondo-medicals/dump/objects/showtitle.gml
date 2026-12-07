// object showtitle (index 39)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alpha=0
reload=120
draw_x=0
draw_y=0
my_angle=2-random(4)
d3d_end()
d3d_set_fog(0,c_black,0,0)
d3d_set_lighting(0)
draw_set_color(c_white)
draw_set_font(font0)
texture_set_interpolation(true)
draw_set_halign(fa_center)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_alpha(alpha)
draw_x+=-0.1+random(0.2)
draw_y+=-0.1+random(0.2)
if round(random(30))=1 draw_x=0
if round(random(30))=1 draw_y=0
if global.my_room=1 draw_text_transformed(160+draw_x,100+draw_y,"DISSORIENTATION 1:#FOLLOW THE ARROW POINTS",1,1,my_angle)
if global.my_room=2 draw_text_transformed(160+draw_x,100+draw_y,"DISSORIENTATION 2:#DECEPTIVE PERCEPTIONS",1,1,my_angle)
if global.my_room=3 draw_text_transformed(160+draw_x,100+draw_y,"DISSORIENTATION 3:#DEAD END",1,1,my_angle)
if global.my_room=4 draw_text_transformed(160+draw_x,100+draw_y,"DISSORIENTATION 4:#PUSH OVER THE WALLS",1,1,my_angle)
if global.my_room=5 draw_text_transformed(160+draw_x,100+draw_y,"DISSORIENTATION 5:#COUNTS TO FIFTEEN",1,1,my_angle)
if global.my_room=6 draw_text_transformed(160+draw_x,100+draw_y,"DISSORIENTATION 6:#WALLS YOU CAN'T SEE",1,1,my_angle)
if global.my_room=7 draw_text_transformed(160+draw_x,100+draw_y,"DISSORIENTATION 7:#HIGH RISK VARIATION",1,1,my_angle)
if global.my_room=8 draw_text_transformed(160+draw_x,100+draw_y,"DISSORIENTATION 8:#PUSH RIGHT BUTTONS",1,1,my_angle)
if global.my_room=9 {with instructions_obj instance_destroy() draw_text_transformed(160+draw_x,100+draw_y,"THE END",1,1,my_angle)}
if reload>0
{
if alpha<1 {alpha+=0.01 exit}
if reload>0 reload-=1
exit
}
draw_set_alpha(1)
if alpha>0 alpha-=0.01 else {if global.my_room<9 execute_string("room=level"+string(global.my_room))}
// --- end code ---
