if file_exists("r4data") file_delete("r4data")
my_file=file_text_open_write("r4data")
file_text_write_string(my_file,global.name)
file_text_writeln(my_file)
file_text_write_string(my_file,string(my_score))
global.highscore=my_score
file_text_close(my_file)
url="http://h1.ripway.com/cactussoft/r4/highscore.php"+"?action=set&&name="+global.name+"&&score="+string(my_score)
string_replace_all(url," ","%20")
//call the file
download_file(url,"result.txt")
