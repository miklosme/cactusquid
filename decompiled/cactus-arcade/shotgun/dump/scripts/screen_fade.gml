sound_play(next)
start_x=0
if room=intro {vol=255}
repeat ((640+480)/32+4)
{
if room=intro {if vol>15 {vol-=15 jbfmod_set_master_volume(vol)}}
start_y=0
repeat(480/32)
{
if start_y<480 draw_sprite(sprBlack,0,start_x-start_y,start_y)
start_y+=32
}
start_x+=32
screen_refresh()
sleep(20)
}
if room=intro {jbfmod_load_song(1,"minipitt.mod") jbfmod_set_master_volume(255) jbfmod_play_song(1)} 
sleep(100)
if global.nextlevel=1 
{
draw_set_font(font0) draw_set_halign(fa_center)
draw_set_color(c64_orange)
if room=intro draw_text_transformed(320,180,"L E V E L  1#THE TOWER",2,4,0)
if room=level1 draw_text_transformed(320,180,"L E V E L  2#THE WAREHOUSE",2,4,0)
if room=level2 draw_text_transformed(320,180,"L E V E L  3#THE SHAFT",2,4,0)
if room=level3 draw_text_transformed(320,180,"L E V E L  4#THE ASSEMBLY",2,4,0)
if room=level4 draw_text_transformed(320,180,"L E V E L  5#THE LOUNGE",2,4,0)
if room=level5 draw_text_transformed(320,180,"L E V E L  6#THE STABLE",2,4,0)
if room=level6 draw_text_transformed(320,180,"L E V E L  7#THE FACORY",2,4,0)
if room=level7 draw_text_transformed(320,180,"L E V E L  8#THE ACCOUNTANT",2,4,0)
draw_set_halign(fa_left)
screen_refresh()
if room=level8 nothing=1 else sleep(1250)
}


