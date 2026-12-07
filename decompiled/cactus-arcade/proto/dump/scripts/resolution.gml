// a0 = w, a1 = h, a2 = fullscreen
if (argument0 > 0 && argument1 > 0)
{
   view_wview[0] = argument0;
   view_hview[0] = argument1;
   view_wport[0] = argument0;
   view_hport[0] = argument1;
   
   if (!argument2)
   {
       view_xport[0] = room_width-argument0;
       view_yport[0] = room_height-argument1;
       window_set_rectangle(display_get_width()/2 - argument0/2, display_get_height()/2 - argument1/2, argument0, argument1);
   }
}

window_set_fullscreen(argument2);

if (argument2 && argument0 > 0 && argument1 > 0)
{
   display_set_size(argument0, argument1);
}
