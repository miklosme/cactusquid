if randomon=0 random_set_seed(level) else randomize()
number=1+floor(random(level*0.5))

if number>20 number=20

h=random(255)
reload=300
dir=0
repeat number
{
petals=5+floor(random(20))
my_x=random(240)
my_y=random(240)
yscale=2+random(2)
index=floor(random(4))
turn=random(3)
repeat (petals)
{
color=make_color_hsv(h,random(255),180+random(75))
my_id=instance_create(320-my_x,my_y,bgun)
my_id.image_angle=270-dir
my_id.reload=reload
my_id.image_index=index
my_id.image_yscale=yscale
my_id.image_blend=color
my_id.turn=turn
my_id.my_y=my_y
my_id=instance_create(320+my_x,my_y,bgun)
my_id.image_angle=270+dir
my_id.reload=reload
my_id.image_index=index
my_id.image_yscale=-yscale
my_id.image_blend=color
my_id.turn=-turn
my_id.my_y=my_y
dir+=360/petals
if reload>0 reload-=10 else reload=300
}
}
level+=1
