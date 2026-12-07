draw_set_alpha(0.02)
repeat (100)
{
draw_set_color(c_black)
draw_rectangle(-1,-1,room_width+1,room_height+1,0)
screen_refresh()
sleep(3)
}
draw_set_alpha(1)
