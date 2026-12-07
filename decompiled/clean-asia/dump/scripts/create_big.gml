
start_x=0
start_y=0
pieces=0
i=0
repeat (16*16)
{
if surface_getpixel(my_surf,start_x,start_y)=c_white {my_i[i]=instance_create(x+(start_x-8)*48,y+(start_y-8)*48,block) pieces+=1}
if start_x<16 start_x+=1 else {start_x=0 start_y+=1}
i+=1
}
i=0
repeat pieces
{
my_i[i].target=id
my_i[i].image_blend=argument1
i+=1
}
my_dir=0
start=0
surface_free(my_surf)
