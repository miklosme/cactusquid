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
sleep(100)
if room=intro {jbfmod_load_song(1,"minipitt.mod") jbfmod_set_master_volume(255) jbfmod_play_song(1)} 
