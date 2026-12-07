if randomon=0 random_set_seed(level) else randomize()
level+=1
if god>3 exit
arms=6+round(random(4))
my_id=instance_create(320,-100,godhead)
my_id.image_index=god
h=random(255)
repeat arms
{
segments=ceil(random(level))
if segments>10 segments=10
my_id1=my_id
my_id2=my_id
start_scale=1+random(3)
end_scale=0.5+random(2)
scale=start_scale
i=1
repeat segments
{
t_id1=my_id1
t_id2=my_id2
color=make_color_hsv(h,random(255),200+random(55))
angle=random(180)
turn=-1.5+random(3)
reload=floor(random(300))
my_id1=instance_create(x,y,arm)
my_id1.image_xscale=scale
my_id1.image_yscale=scale
my_id1.image_angle=270-angle
my_id1.h=h
my_id1.reload=reload
my_id1.target=t_id1
my_id1.turn=-turn
if i=segments my_id1.image_index=1
my_id2=instance_create(x,y,arm)
my_id2.image_xscale=scale
my_id2.image_yscale=scale
my_id2.image_angle=270+angle
my_id2.h=h
my_id2.reload=reload
my_id2.target=t_id2
my_id2.turn=turn
scale-=(start_scale-end_scale)/segments
if i=segments my_id2.image_index=1
}
}
