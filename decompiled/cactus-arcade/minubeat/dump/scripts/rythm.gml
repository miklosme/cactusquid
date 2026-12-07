alarm[0]=40
with player
{
image_xscale=1.2
image_yscale=1.2
}
with square
{
image_xscale=1.1
image_yscale=1.1
}
if step=0 or step=2 {if global.vol=0 sound_play(bass) else sound_play(bassl)}
if step=1 or step=3 
{
if global.vol=0 sound_play(snare) else sound_play(snarel)
}
if step<3 step+=1 else step=0
