i=0 
repeat pieces
{
if instance_exists(my_i[i])
{
with my_i[i]
{
my_angle=image_angle 
image_angle=0 
my_x=x 
my_y=y 
x=start_x-6000
y=start_y-6000
}
}
i+=1
}

i=0
repeat pieces
{
if instance_exists(my_i[i])
{
with my_i[i] get_outline()
}
i+=1
}

i=0
repeat pieces
{
if instance_exists(my_i[i])
{
with my_i[i]
{
x=my_x
y=my_y
image_angle=my_angle
}
}
i+=1
}
