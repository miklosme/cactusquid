random_set_seed(argument0)
my_id=instance_create(argument1,argument2,rocket_enemy)
my_id.speed=2
my_id.direction=argument4
with my_id
{
positions=3
i=0
repeat (positions)
{
if argument3=0 get_x[i]=160+random(60) else get_x[i]=160-random(60)
get_y[i]=45+random(90)
if i>0
{
while point_distance(get_x[i],get_y[i],get_x[i-1],get_y[i-1])<60
{
if argument3=0 get_x[i]=160+random(60) else get_x[i]=160-random(60)
get_y[i]=45+random(90)
}
}
i+=1
}
parts=4+round(random(6))
i=0
repeat parts
{
type=round(random(0.8))
xsize=3+random(5)
ysize=3+random(5)
zsize=3+random(5)
xpos=-16+random(32)
ypos=-16+random(32)
zpos=-8+random(16)
angle=random(180)
color=make_color_hsv(0,0,200+random(55))
turn=-0.5+random(1)
yangle=random(360)
xangle=random(360)
type[i]=type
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

beams=floor(1+random(3))
if beams>parts beams=parts
i=0
repeat beams
{
maxrel[i]=60+random(300-gameplay.level)
if maxrel[i]<80 maxrel[i]=80
reload1[i]=floor(random(maxrel[i]))
bangle[i]=random(320)
myscale[i]=1.8+random(0.5)
myfired[i]=0
i+=1
}

}
randomize()
