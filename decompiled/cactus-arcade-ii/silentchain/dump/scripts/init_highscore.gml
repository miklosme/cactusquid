if !file_exists("highscore")
{
my_file=file_text_open_write("highscore")
file_text_write_string(my_file,"0")
global.highscore=0
file_text_close(my_file)
}
else
{
my_file=file_text_open_read("highscore")
global.highscore=file_text_read_real(my_file)
file_text_close(my_file)
}
kills=0
