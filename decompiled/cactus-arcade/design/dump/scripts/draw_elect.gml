full_length=argument0 //point_distance(x1,y1,x2,y2)
dir=argument1 //point_direction(x1,y1,x2,y2)
length=2
i=0
repeat floor(full_length/4)
{
change_val=-4+random(8)
my_x[i]=x+lengthdir_x(length,dir)+lengthdir_x(change_val,dir-90)
my_y[i]=y+lengthdir_y(length,dir)+lengthdir_y(change_val,dir-90)
i+=1
length+=4
}
i-=1
while i>0
{
draw_line(my_x[i],my_y[i],my_x[i-1],my_y[i-1])
i-=1
}
