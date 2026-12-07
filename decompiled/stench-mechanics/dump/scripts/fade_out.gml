i=0
repeat (12)
{
start_x=0
start_y=0
while start_y<480
{
draw_sprite(sprFade,i,start_x,start_y)
if start_x<992 start_x+=32 else {start_y+=64 start_x=0}
}
screen_refresh()
sleep(60)
i+=1
if i=12 sleep(200)
}
