global.name=""
keyboard_string=""
if file_exists("profile")
{
global.first=0
my_file=file_text_open_read("profile")
global.name=file_text_read_string(my_file)
global.name=string_copy(global.name,1,12)
file_text_close(my_file)
room_goto_next()
}
else global.first=1
