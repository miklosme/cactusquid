url="http://h1.ripway.com/cactussoft/silent/highscore.php"+"?action=set&&name="+global.name+"&&score="+string(kills)
string_replace_all(url," ","%20")
//call the file
download_file(url,"result.txt")
global.highscore=kills
file_delete("highscore")
my_file=file_text_open_write("highscore")
file_text_write_string(my_file,string(global.highscore)) 
file_text_close(my_file)
