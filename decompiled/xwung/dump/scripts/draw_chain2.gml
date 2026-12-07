start_x=duplicate.x
start_y=duplicate.y
dir=point_direction(start_x,start_y,player.x,player.y)
addx=lengthdir_x(14,dir)
addy=lengthdir_y(14,dir)
repeat (point_distance(duplicate.x,duplicate.y,player.x,player.y)*(1/14))
{
draw_sprite_ext(sprChain,0,start_x,start_y,1,1,dir,make_color_hsv(65-random(30),255-random(100),255),1)
start_x+=addx
start_y+=addy
}
