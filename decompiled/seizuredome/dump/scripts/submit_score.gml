draw_set_color(make_color_hsv(0,0,5))
draw_set_blend_mode(bm_add)
repeat (120)
{
draw_rectangle(0,0,800,600,0)
screen_refresh()
sleep(5)
}
draw_set_blend_mode(bm_normal)
url="http://h1.ripway.com/cactussoft/seizure/highscore.php"+"?action=set&&name="+global.name+"&&score="+string(realscore)
string_replace_all(url," ","%20")
//call the file
download_file(url,"result.txt")
global.highscore=realscore
file_delete("seizurefile")
my_file=file_text_open_write("seizurefile")
file_text_write_string(my_file,string(global.name)) 
file_text_writeln(my_file)
file_text_write_string(my_file,string(global.highscore))
file_text_writeln(my_file)
file_text_write_string(my_file,string(global.scale))
file_text_close(my_file)
realscore=0
myscore=0
