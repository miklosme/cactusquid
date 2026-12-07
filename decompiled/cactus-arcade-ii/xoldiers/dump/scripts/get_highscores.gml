global.highscores=netread("http://distractionware.com/cactus/xoldiers/xoldiers_highscorelist.php",3000000)
number=0
global.highscores=string_delete(global.highscores,1,1)
repeat string_count("#",global.highscores)*0.5
{
letters=string_pos("#",global.highscores)
author[number]=string_copy(global.highscores,1,letters-1)
global.highscores=string_delete(global.highscores,1,letters)
letters=string_pos("#",global.highscores)
highscore[number]=string_copy(global.highscores,1,letters-1)
global.highscores=string_delete(global.highscores,1,letters)
number+=1
}
