draw_set_alpha(0.02)
draw_set_color(c_black)
repeat (100)
{
draw_rectangle(-1000,-1000,room_width+1000,room_height+1000,0)
screen_refresh()
sleep(5)
}
draw_set_alpha(1)
