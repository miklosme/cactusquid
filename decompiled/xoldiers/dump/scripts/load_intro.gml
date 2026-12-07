if argument0=0 global.levelstring=netread("http://distractionware.com/cactus/xoldiers/xoldiers_level_download.php?action=getlevel&name="+global.my_level,3000);
global.levelstring=string_replace_all(global.levelstring,"%20"," ")
global.levelstring=string_replace_all(global.levelstring,"%23","#")
letter=string_pos("|",global.levelstring)
global.mission=string_copy(global.levelstring,1,letter-1)
my_file=file_text_open_write(working_directory+"\"+global.mission)
file_text_write_string(my_file,global.levelstring)
file_text_close(my_file)
global.levelstring=string_delete(global.levelstring,1,letter)
letter=string_pos("|",global.levelstring)
global.introtalk=string_copy(global.levelstring,1,letter-1)
global.levelstring=string_delete(global.levelstring,1,letter)
my_id=instance_create(320,112,briefing)
with my_id
{
text[0]=global.introtalk
texts=0
}
