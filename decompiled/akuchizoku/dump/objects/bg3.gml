// object bg3 (index 69)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
origx=0
my_color=make_color_rgb(200,200,175)
piecey=0
piecespeed=0
reload=0
amount1=0
amount2=0
phase=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1 else
{
reload=10
my_id=instance_create(660,240+piecey,bgpiece)
my_id.hspeed=-4
my_id.image_yscale=-4
my_id=instance_create(660,240-piecey,bgpiece)
my_id.hspeed=-4
piecey+=piecespeed
if round(random(100))=2 piecespeed=-8
if round(random(100))=2 piecespeed=8
if round(random(100))=2 piecespeed=0
if round(random(100))=2 piecespeed=0
if piecey+piecespeed>120 piecespeed=0
if piecey+piecespeed<0 piecespeed=0
my_y=random(96)
my_id=instance_create(680,410-my_y,bgtree)
my_id.hspeed=-12+my_y/14
if round(random(62))=2 instance_create(780,200+random(80),board)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if phase=0 bgcolor=merge_color(c_pink,c_purple,amount1)
if phase=1 bgcolor=merge_color(c_purple,c_navy,amount1)
if phase=2 bgcolor=merge_color(c_navy,c_purple,amount1)
if phase=3 bgcolor=merge_color(c_purple,c_pink,amount1)
if amount1<1 amount1+=0.0005 else {amount1=0 if phase<3 phase+=1 else phase=0}
background_color=bgcolor
mergecolor=merge_color(my_color,background_color,0.5)
draw_set_color(merge_color(make_color_rgb(225,225,215),background_color,0.5))
draw_rectangle(0,0,641,60,0)
draw_rectangle(0,420,641,480,0)
draw_sprite_ext(dot,0,0,60,160,1,0,mergecolor,1)
draw_sprite_ext(dot,0,0,420,160,1,0,mergecolor,1)
i=0
repeat (7)
{
draw_line_scale(origx+i*91,60,origx+i*91+lengthdir_x(100,point_direction(320,240,origx+i*91,60)),60+lengthdir_y(100,point_direction(320,240,origx+i*91,60)),mergecolor,1)
draw_line_scale(origx+i*91,420,origx+i*91+lengthdir_x(100,point_direction(320,240,origx+i*91,420)),420+lengthdir_y(100,point_direction(320,240,origx+i*91,420)),mergecolor,1)
i+=1
}
if origx>13 origx-=13 else origx=90
draw_rectangle(0,440,641,456,0)
draw_sprite_ext(dot,0,0,440,160,1,0,mergecolor,1)
draw_sprite_ext(dot,0,0,456,160,1,0,mergecolor,1)
draw_rectangle(0,20,641,36,0)
draw_sprite_ext(dot,0,0,20,160,1,0,mergecolor,1)
draw_sprite_ext(dot,0,0,36,160,1,0,mergecolor,1)
// --- end code ---
