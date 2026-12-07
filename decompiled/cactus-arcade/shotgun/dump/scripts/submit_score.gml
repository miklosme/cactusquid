url="http://h1.ripway.com/cactussoft/sgn/highscore.php"+"?action=set&&name="+global.name+"&&score="+string(global.my_score)
string_replace_all(url," ","%20")
//call the file
download_file(url,"result.txt")
global.highscore=global.my_score
file_delete("c64.sgn")
my_file=file_text_open_write("c64.sgn")
file_text_write_string(my_file,string(global.name)) 
file_text_writeln(my_file)
file_text_write_string(my_file,string(global.highscore))
file_text_writeln(my_file)
file_text_close(my_file)
myscore=0
