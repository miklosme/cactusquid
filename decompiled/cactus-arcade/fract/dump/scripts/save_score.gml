highscore=my_score
file_delete("config.dat")
my_file=file_text_open_write("config.dat")
file_text_write_string(my_file,string(highscore))
file_text_close(my_file)
my_score=0
