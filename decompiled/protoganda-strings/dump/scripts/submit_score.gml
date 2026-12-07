if global.online=1
{
draw_set_color(c_white)
draw_rectangle(0,0,641,341,0)
screen_refresh()
if global.ikaruga=0 url="http://h1.ripway.com/cactussoft/protoganda/highscore.php"+"?action=set&&name="+global.name+"&&score="+string(global.my_score) else url="http://h1.ripway.com/cactussoft/protoruga/highscore.php"+"?action=set&&name="+global.name+"&&score="+string(global.my_score)
string_replace_all(url," ","%20")
//call the file
download_file(url,"result.txt")
}
if global.ikaruga=0 global.highscore1=global.my_score else global.highscore2=global.my_score
file_delete("highscore")
my_file=file_text_open_write("highscore")
file_text_write_string(my_file,string(global.highscore1)) 
file_text_writeln(my_file)
file_text_write_string(my_file,string(global.highscore2))
file_text_close(my_file)
