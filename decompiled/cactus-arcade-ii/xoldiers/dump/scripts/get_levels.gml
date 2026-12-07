global.levels=netread("http://distractionware.com/cactus/xoldiers/xoldiers_level_download.php",3000000)
number=0
global.levels=string_delete(global.levels,1,1)
repeat string_count("#",global.levels)*0.5
{
letters=string_pos("#",global.levels)
author[number]=string_copy(global.levels,1,letters-1)
global.levels=string_delete(global.levels,1,letters)
letters=string_pos("#",global.levels)
level[number]=string_copy(global.levels,1,letters-1)
global.levels=string_delete(global.levels,1,letters)
number+=1
}
