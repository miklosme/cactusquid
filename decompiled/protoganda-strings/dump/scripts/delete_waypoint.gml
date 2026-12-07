with edit_enemy
{
if waypoints>0
{
i=current
repeat ((waypoints-current)-1)
{
get_x[i]=get_x[i+1]
get_y[i]=get_y[i+1]
waypoints-=1
current=waypoints-1
}
waypoints-=1
current=waypoints-1
}
}
