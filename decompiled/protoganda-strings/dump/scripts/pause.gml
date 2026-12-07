with all {if !object_index=atmosphere {if visible=1 event_perform(ev_draw,0)}}
file_delete("pausescreen.bmp")
screen_save("pausescreen.bmp")
if global.sprite>0 sprite_delete(global.sprite)
global.sprite=sprite_add(working_directory+"\pausescreen.bmp",0,0,0,0,1,view_wport[0]/2,view_hport[0]/2)
if global.sprite<0 show_message("asdasd")
with all persistent=0
room_set_view(pauseroom,0,1,0,0,view_wport[0],view_hport[0],0,0,view_wport[0],view_hport[0],0,0,0,0,-1)
room=pauseroom
