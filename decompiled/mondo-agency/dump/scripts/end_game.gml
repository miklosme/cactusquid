d3d_end()
draw_set_alpha(0.02)
draw_set_color(c_black)
repeat (60)
{
draw_rectangle(0,0,320,240,0)
screen_refresh()
sleep(10)
}
game_end()
