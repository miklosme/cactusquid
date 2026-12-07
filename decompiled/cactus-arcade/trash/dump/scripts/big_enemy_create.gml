if randomon=0 random_set_seed(level) else randomize()
number=floor(random(level))
if number>40 number=40
i=0
instance_create(320,-100,big_enemy)
repeat number
{
color=make_color_hsv(0,0,100+random(155))
my_x=random(150)
my_y=-100-i*24
if my_y<-280 my_y=-280+random(180)
angle=random(360)
xscale=1+random(3)
yscale=1+random(3)
index=floor(random(9))
get_turret=round(random(1))
turn=-5+random(10)
reload=random(300)
my_id=instance_create(320-my_x,my_y,bpiece)
my_id.image_index=index
my_id.image_angle=-angle
my_id.image_xscale=xscale
my_id.image_yscale=yscale
my_id.image_blend=color
my_id.turn=turn*0.5
my_id.reload=reload
if get_turret=1
{
tid=instance_create(my_id.x,my_id.y,bturret)
tid.target=my_id
tid.turn=turn
tid.reload=floor(reload)
tid.image_angle=270
}
my_id=instance_create(320+my_x,my_y,bpiece)
my_id.image_xscale=-xscale
my_id.image_yscale=yscale
my_id.image_angle=angle
my_id.image_index=index
my_id.image_blend=color
my_id.reload=reload
my_id.turn=-turn*0.5
if get_turret=1
{
tid=instance_create(my_id.x,my_id.y,bturret)
tid.target=my_id
tid.turn=-turn
tid.reload=floor(reload)
tid.image_angle=270
}
i+=1
}
level+=1
