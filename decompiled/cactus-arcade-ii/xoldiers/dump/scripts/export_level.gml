level_string=""
level_string+=global.leveltitle+"|"
level_string+=global.introtalk+"|"
with entity 
{
addstring=""
repeat (3-string_length(string(x))) addstring+="0"
addstring+=string(x)
leveleditor.level_string+=addstring
addstring=""
repeat (3-string_length(string(y))) addstring+="0"
addstring+=string(y)
leveleditor.level_string+=addstring
addstring=""
repeat (2-string_length(string(my_obj))) addstring+="0"
addstring+=string(my_obj)
leveleditor.level_string+=addstring
}
my_file=file_text_open_write(working_directory+"\"+string(global.leveltitle)+".xpl")
file_text_write_string(my_file,level_string)
file_text_close(my_file)
global.level_string=level_string
submit_level()
global.level_string=""


level_string=""
level_string+=global.leveltitle+"|"
level_string+=global.introtalk+"|"
with entity 
{
addstring=""
repeat (3-string_length(string(x))) addstring+="0"
addstring+=string(x)
leveleditor.level_string+=addstring
addstring=""
repeat (3-string_length(string(y))) addstring+="0"
addstring+=string(y)
leveleditor.level_string+=addstring
addstring=""
repeat (2-string_length(string(sprite_index))) addstring+="0"
addstring+=string(sprite_index)
leveleditor.level_string+=addstring
}
my_file=file_text_open_write(working_directory+"\"+string(global.leveltitle)+".xol")
file_text_write_string(my_file,level_string)
file_text_close(my_file)
level_string=""
