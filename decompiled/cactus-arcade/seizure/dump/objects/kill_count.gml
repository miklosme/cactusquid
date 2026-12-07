// object kill_count (index 19)
// sprite: sprite6
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(player)
{
if player.x<400 target_x=600 else target_x=200
if player.y<300 target_y=430 else target_y=100
motion_add(point_direction(x,y,target_x,target_y),point_distance(x,y,target_x,target_y)*0.025)
if speed>2+point_distance(x,y,target_x,target_y)*0.1 speed=2+point_distance(x,y,target_x,target_y)*0.1
}
else motion_add(point_direction(400,300,x,y),0.5)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_color(c_black)
draw_text_transformed(x-1,y,"KILL COUNT: "+string(court.kills),2,2,hspeed*2)
draw_text_transformed(x+1,y,"KILL COUNT: "+string(court.kills),2,2,hspeed*2)
draw_text_transformed(x,y+1,"KILL COUNT: "+string(court.kills),2,2,hspeed*2)
draw_text_transformed(x,y-1,"KILL COUNT: "+string(court.kills),2,2,hspeed*2)
draw_set_font(font2)
draw_text_transformed(x-1,y+32,"COMBO: "+string(court.combo)+" TIME: "+string(ceil(court.combotime*(1/60))),2,2,hspeed*2)
draw_text_transformed(x+1,y+32,"COMBO: "+string(court.combo)+" TIME: "+string(ceil(court.combotime*(1/60))),2,2,hspeed*2)
draw_text_transformed(x,y+1+32,"COMBO: "+string(court.combo)+" TIME: "+string(ceil(court.combotime*(1/60))),2,2,hspeed*2)
draw_text_transformed(x,y-1+32,"COMBO: "+string(court.combo)+" TIME: "+string(ceil(court.combotime*(1/60))),2,2,hspeed*2)
draw_text_transformed(x-1,y+52,"SCORE: "+string(court.myscore),2,2,hspeed*2)
draw_text_transformed(x+1,y+52,"SCORE: "+string(court.myscore),2,2,hspeed*2)
draw_text_transformed(x,y+1+52,"SCORE: "+string(court.myscore),2,2,hspeed*2)
draw_text_transformed(x,y-1+52,"SCORE: "+string(court.myscore),2,2,hspeed*2)
draw_set_color(background_color)
draw_set_font(font0)
draw_text_transformed(x,y,"KILL COUNT: "+string(court.kills),2,2,hspeed*2)
draw_set_font(font2)
draw_text_transformed(x,y+32,"COMBO: "+string(court.combo)+" TIME: "+string(ceil(court.combotime*(1/60))),2,2,hspeed*2)
draw_text_transformed(x,y+52,"SCORE: "+string(court.myscore),2,2,hspeed*2)
if instance_exists(player)
{
draw_set_alpha(0.5)
i=0
x1=x+lengthdir_x(50,180+hspeed*2)
y1=y+69+i*2+lengthdir_y(50,180+hspeed*2)
repeat (4)
{
draw_set_color(make_color_hsv(50*i,random(255),210))
if player.alarm[i]>0 
{
x2=x1+lengthdir_x(player.alarm[i]*(1/12),hspeed*2)
y2=y1+lengthdir_y(player.alarm[i]*(1/12),hspeed*2)
draw_line_width(x1,y1+i*5,x2,y2+i*5,4)
}
i+=1
}
draw_set_color(c_gray)
if player.ammo>0
{
x2=x1+lengthdir_x(player.ammo/2,hspeed*2)
y2=y1+lengthdir_y(player.ammo/2,hspeed*2)
draw_line_width(x1,y1+i*5,x2,y2+i*5,4)
}
draw_set_alpha(1)
}
// --- end code ---
