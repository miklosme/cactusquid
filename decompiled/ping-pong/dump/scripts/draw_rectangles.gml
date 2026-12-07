bgm_FadeVol(global.song2,0,0)
i=0
repeat (100) {
rectangleSize[i]=0
rectangleColor[i]=make_color_hsv(random(255),200,220)
i+=1
}
rectangleSize[0]=4
sound_play(effect2)
draw_set_color(c_yellow)
draw_rectangle(0,0,room_width,room_height,0)
with objLeftPlayer draw_normal()
with objTable draw_normal()
with objBall draw_normal()
with objEnemy draw_normal()
screen_refresh()
sleep(500)
sound_play(effect1)
repeat (200)
{
draw_set_color(c_yellow)
draw_rectangle(0,0,room_width,room_height,0)
rectangles=ceil(rectangleSize[0]*0.025)
if rectangles>100 rectangles=100
i=0
repeat (rectangles)
{
rectangleSize[i]+=2
draw_set_color(rectangleColor[i])
draw_rectangle(((argument0-rectangleSize[i]*2)*(1/6))*6,((argument1-rectangleSize[i])*(1/3))*3,((argument0+rectangleSize[i]*2)*(1/6))*6,((argument1+rectangleSize[i])*(1/3))*3,0)
i+=1
}
with objLeftPlayer draw_normal()
with objTable draw_normal()
with objBall draw_snap()
with objEnemy draw_normal()
screen_refresh()
sleep(2)
}
sound_play(effect3)
height=12
repeat (60)
{
draw_set_color(c_white)
draw_rectangle(0,argument1-height,room_width,argument1+height,0)
with objLeftPlayer draw_normal()
with objTable draw_normal()
with objBall draw_snap()
with objEnemy draw_normal()
height+=6
screen_refresh()
sleep(2)
}
background_color=c_white
objGameplay.amount=1
bgm_FadeVol(global.song2,100,800)
