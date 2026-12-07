draw_set_valign(fa_top)
draw_set_color(make_color_hsv(150,100,100))
draw_rectangle(0,0,room_width,room_height,0)
draw_set_color(make_color_hsv(150,100,150))
draw_set_font(font0)
draw_set_halign(fa_center)
draw_text_transformed(512,32,argument0,6,3,0)
i=0 repeat (4)
{
if argument1=i color=c_white else color=c_black
draw_sprite_ext(spr[i],0,512-192+i*128,140,1,1,0,color,1)
i+=1
}
screen_refresh()
sleep(1700)
