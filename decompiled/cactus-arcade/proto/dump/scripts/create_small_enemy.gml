random_set_seed(argument0)
my_id=instance_create(argument1,argument2,small_enemy)
my_id.speed=2
my_id.direction=argument4
with my_id
{
positions=10+round(random(6))
i=0
repeat (positions)
{
if argument3=0 get_x[i]=160+random(60) else get_x[i]=160-random(60)
get_y[i]=45+random(90)
i+=1
}
parts=2+round(random(8))
i=0
repeat parts
{
xsize=random(8)
ysize=random(8)
zsize=random(8)
xpos=-16+random(32)
ypos=-16+random(32)
zpos=-8+random(16)
angle=random(180)
color=make_color_hsv(0,0,200+random(55))
turn=-2+random(4)
yangle=random(360)
xangle=random(360)
xsize[i]=xsize
ysize[i]=ysize
zsize[i]=zsize
xpos[i]=xpos
ypos[i]=ypos
zpos[i]=zpos
yangle[i]=yangle
xangle[i]=xangle
angle[i]=angle
color[i]=color
turn[i]=turn
i+=1
}

beams=parts
i=0
repeat beams
{
bangle[i]=random(320)
maxrel[i]=60+random(300-gameplay.level)
if maxrel[i]<80 maxrel[i]=80
reload1[i]=floor(random(maxrel[i]))
bspeed[i]=1+random(1)
i+=1
}

}
randomize()
