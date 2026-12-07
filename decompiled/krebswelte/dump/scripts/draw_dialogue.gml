draw_set_font(font0)
draw_set_color(c_black)
if argument2>0.25
{
length2=-200+argument2*800
if length2>string_width(argument3) length2=string_width(argument3)
draw_set_color(c_white)
draw_rectangle(argument0+10,argument1-12-string_height(argument3),argument0+10+length2+4,argument1-10,0)
draw_set_color(c_black)
draw_rectangle(argument0+10,argument1-12-string_height(argument3),argument0+10+length2+4,argument1-10,1)
}
length=argument2*40
if length>10 length=10
draw_line(argument0-1,argument1-1,argument0+length,argument1-2-length)
draw_line(argument0,argument1,argument0+1+length,argument1-1-length)
draw_set_color(c_white)
draw_line(argument0,argument1-1,argument0+length+1,argument1-1-length-1)
draw_set_color(c_black)
if argument2>0.5
{
draw_text(argument0+12,argument1-11-string_height(argument3),string_copy(argument3,0,string_length(argument3)*(-1+argument2*2)))
}
