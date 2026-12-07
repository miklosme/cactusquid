global.nearest=99999
global.my_id=-1
with gun
{
global.dist=point_distance(x,y,player.x,y)
if global.dist<global.nearest {global.nearest=global.dist global.my_id=id}
}
return global.my_id
