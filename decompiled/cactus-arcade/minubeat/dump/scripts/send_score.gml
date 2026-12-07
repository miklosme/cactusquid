url="http://h1.ripway.com/cactussoft/minubeat/highscore.php"+"?action=set&&name="+global.name+"&&score="+string(global.my_score)
string_replace_all(url," ","%20")
//call the file
download_file(url,"result.txt")
global.highscore=global.my_score
my_file=file_text_open_write("minusettings")
file_text_write_string(my_file,string(global.highscore))
file_text_writeln(my_file)
file_text_write_string(my_file,global.name)
file_text_close(my_file)
