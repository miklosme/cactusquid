my_file=file_text_open_read(working_directory+"\"+argument0+".xol")
global.leveltitle=argument0
global.levelstring=file_text_read_string(my_file)
file_text_close(my_file)
letter=string_pos("|",global.levelstring)
global.mission=string_copy(global.levelstring,1,letter-1)
global.levelstring=string_delete(global.levelstring,1,letter)
letter=string_pos("|",global.levelstring)
global.introtalk=string_copy(global.levelstring,1,letter-1)
global.levelstring=string_delete(global.levelstring,1,letter)
repeat string_length(global.levelstring)*(1/8)
{
my_x=string_copy(global.levelstring,1,3)
my_y=string_copy(global.levelstring,4,3)
my_sprite=string_copy(global.levelstring,7,2)
my_id=instance_create(real(my_x),real(my_y),entity)
my_id.sprite_index=real(my_sprite)
with my_id get_obj()
global.levelstring=string_delete(global.levelstring,1,8)
}
global.levelstring=""
