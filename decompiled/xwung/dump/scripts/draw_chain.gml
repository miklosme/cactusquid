start_x=sledge.x
start_y=sledge.y
dir=point_direction(start_x,start_y,player.x,player.y)
addx=lengthdir_x(14,dir)
addy=lengthdir_y(14,dir)
start_x+=addx
start_y+=addy
repeat (point_distance(start_x,start_y,player.x,player.y)*(1/14))
{
draw_sprite_ext(sprChain,0,start_x,start_y,1,1,dir,make_color_hsv(random(30),255-random(100),255),1)
start_x+=addx
start_y+=addy
}
