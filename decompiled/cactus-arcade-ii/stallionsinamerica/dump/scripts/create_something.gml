if place_free(argument0,439) 
{
type=floor(random(3))
if type=0
{
instance_create(argument0,448,objHouse)
}
if type=1
{
instance_create(argument0,0,objMisc)
}
if type=2
{
if chutes=1 instance_create(argument0,0,objChute)
}
}
