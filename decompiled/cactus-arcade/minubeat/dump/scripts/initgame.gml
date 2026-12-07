if file_exists("minusettings")
{
my_file=file_text_open_read("minusettings")
global.highscore=file_text_read_real(my_file)
file_text_readln(my_file)
global.name=file_text_read_string(my_file)
file_text_close(my_file)
}
else
{
my_file=file_text_open_write("minusettings")
file_text_write_string(my_file,"0")
file_text_writeln(my_file)
file_text_close(my_file)
global.highscore=0
global.name=""
}
