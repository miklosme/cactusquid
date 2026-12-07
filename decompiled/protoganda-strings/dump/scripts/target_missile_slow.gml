if instance_exists(rocket) exit
if missilereload>0 missilereload-=0.25 else
{
missilereload=100
i=1
sound_play(sound10)
repeat missiles
{
mscale=1.8+random(0.5)
my_id=instance_create(x,y,rocket)
my_id.direction=270+missile_dir*i
my_id.scale=mscale
my_id.image_angle=270+missile_dir*i
my_id.master=id
my_id.speed=1+i*0.25
my_id=instance_create(x,y,rocket)
my_id.direction=270-missile_dir*i
my_id.scale=mscale
my_id.image_angle=270-missile_dir*i
my_id.master=id
my_id.speed=1+i*0.25
i+=1
}
}
