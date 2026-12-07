url="http://distractionware.com/cactus/xoldiers/highscore.php"+"?action=set&&name="+global.name+"&&score="+string(global.gamescore)
string_replace_all(url," ","%20")
//call the file
download_file(url,"result.txt")
global.highscore=global.gamescore
file_delete("xoldiers.dat")
my_file=file_text_open_write("xoldiers.dat")
file_text_write_string(my_file,string(global.name)) 
file_text_writeln(my_file)
file_text_write_string(my_file,string(global.highscore))
file_text_writeln(my_file)
file_text_close(my_file)
global.gamescore=0
