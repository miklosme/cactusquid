if global.game_score>global.highscore
{
global.highscore=global.game_score
file_delete("clean_asia.dat")
my_file=file_text_open_write("clean_asia.dat")
file_text_write_string(my_file,string(global.highscore))
file_text_close(my_file)
}
