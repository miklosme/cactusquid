sound_play(expl1)
if round(random(1)) sound_play(expl2) else sound_play(expl3)
dir=random(360)
number=8-random(3)
repeat number
{
my_id=instance_create(argument0,argument1,objExplosion)
my_id.direction=dir
my_id.speed=random(1)
my_id.friction=0.015
dir+=360/number
}
dir=random(360)
number=16-random(10)
repeat number
{
my_id=instance_create(argument0,argument1,objSmoke)
my_id.direction=dir
my_id.speed=0.5+random(1)
my_id.friction=0.015
dir+=360/number
}
