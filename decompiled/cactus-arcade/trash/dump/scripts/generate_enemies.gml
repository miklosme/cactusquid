if randomon=0 random_set_seed(level) else randomize()
number=floor(random(level))
if number>16 number=16

repeat number
{
my_x=random(320)
target_x=random(320)
target_y=random(240)
start_dir=random(180)
xscale=1+random(1.1)
turn=-5+random(10)
maxreload=40-level*0.2
if maxreload<10 maxreload=10
my_id=instance_create(320-my_x,-100-my_x*0.25,enemy1)
my_id.direction=270+start_dir
my_id.speed=3
my_id.image_xscale=xscale
my_id.image_yscale=xscale
my_id.turn=turn
my_id.target_x=320-target_x
my_id.target_y=target_y
my_id.shots=level*5
my_id.maxreload=maxreload
my_id=instance_create(320+my_x,-100-my_x*0.25,enemy1)
my_id.direction=270-start_dir
my_id.speed=3
my_id.turn=-turn
my_id.image_xscale=xscale
my_id.image_yscale=xscale
my_id.target_x=320+target_x
my_id.target_y=target_y
my_id.shots=level*5
my_id.maxreload=maxreload
}
level+=1
