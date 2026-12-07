url="http://distractionware.com/cactus/xoldiers/xoldiers_level_download.php?action=set&author="+global.name+"&name="+global.leveltitle+"&intro="+global.introtalk+"&contents="+global.level_string
url=string_replace_all(url," ","%20")
url=string_replace_all(url,"#","%23")
//call the file
download_file(url,"result.txt")
