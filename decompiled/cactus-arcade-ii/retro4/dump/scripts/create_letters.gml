i=0
start_x=320-240
start_y=200
repeat 5
{
dir=random(360)
my_id=instance_create(320+lengthdir_x(480,dir),240+lengthdir_y(480,dir),letter)
my_id.direction=random(360) 
my_id.speed=3
my_id.image_index=i
my_id.my_x=start_x
my_id.my_y=start_y
i+=1
start_x+=120
}
