if !instance_exists(segment) exit
if global.split3>0
{
global.split=3
}
else
{
if global.split2>0 global.split=2 else global.split=1
}
global.nearest=99999
global.my_id=-1
with segment
{
if speed=0
{
if split=global.split global.dist=point_distance(x,y,player.x,y)
if global.dist<global.nearest {global.nearest=global.dist global.my_id=id}
}
}
return global.my_id
