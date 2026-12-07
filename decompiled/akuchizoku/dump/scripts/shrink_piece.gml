/*if image_xscale=24
{
my_id=instance_create(x,y,object_index)
my_id.image_xscale=8
my_id.image_yscale=8
my_id.master=master my_id.shade=image_index
my_id=instance_create(x+8,y,object_index)
my_id.image_xscale=8
my_id.image_yscale=8
my_id.master=master my_id.shade=image_index
my_id=instance_create(x+16,y,object_index)
my_id.image_xscale=8
my_id.image_yscale=8
my_id.master=master my_id.shade=image_index
my_id=instance_create(x,y+8,object_index)
my_id.image_xscale=8
my_id.image_yscale=8
my_id.master=master my_id.shade=image_index
my_id=instance_create(x+8,y+8,object_index)
my_id.image_xscale=8
my_id.image_yscale=8
my_id.master=master my_id.shade=image_index
my_id=instance_create(x+16,y+8,object_index)
my_id.image_xscale=8
my_id.image_yscale=8
my_id.master=master my_id.shade=image_index
my_id=instance_create(x,y+16,object_index)
my_id.image_xscale=8
my_id.image_yscale=8
my_id.master=master my_id.shade=image_index
my_id=instance_create(x+8,y+16,object_index)
my_id.image_xscale=8
my_id.image_yscale=8
my_id.master=master my_id.shade=image_index
my_id=instance_create(x+16,y+16,object_index)
my_id.image_xscale=8
my_id.image_yscale=8
my_id.master=master my_id.shade=image_index
instance_destroy()
}

if image_xscale=40
{
my_id=instance_create(x,y,object_index)
my_id.image_xscale=8
my_id.image_yscale=8
my_id.master=master my_id.shade=image_index
my_id=instance_create(x+8,y,object_index)
my_id.image_xscale=8
my_id.image_yscale=8
my_id.master=master my_id.shade=image_index
my_id=instance_create(x+16,y,object_index)
my_id.image_xscale=8
my_id.image_yscale=8
my_id.master=master my_id.shade=image_index
my_id=instance_create(x+24,y,object_index)
my_id.image_xscale=8
my_id.image_yscale=8
my_id.master=master my_id.shade=image_index
my_id=instance_create(x+24,y,object_index)
my_id.image_xscale=8
my_id.image_yscale=8
my_id.master=master my_id.shade=image_index
my_id=instance_create(x,y+8,object_index)
my_id.image_xscale=8
my_id.image_yscale=8
my_id.master=master my_id.shade=image_index
my_id=instance_create(x+8,y+8,object_index)
my_id.image_xscale=8
my_id.image_yscale=8
my_id.master=master my_id.shade=image_index
my_id=instance_create(x+16,y+8,object_index)
my_id.image_xscale=8
my_id.image_yscale=8
my_id.master=master my_id.shade=image_index
my_id=instance_create(x,y+16,object_index)
my_id.image_xscale=8
my_id.image_yscale=8
my_id.master=master my_id.shade=image_index
my_id=instance_create(x+8,y+16,object_index)
my_id.image_xscale=8
my_id.image_yscale=8
my_id.master=master my_id.shade=image_index
my_id=instance_create(x+16,y+16,object_index)
my_id.image_xscale=8
my_id.image_yscale=8
my_id.master=master my_id.shade=image_index
instance_destroy()
}*/

if image_xscale=2 or image_xscale=4 or image_xscale=8 or image_xscale=16
{
my_id=instance_create(x,y,object_index)
my_id.image_xscale=image_xscale*0.5
my_id.image_yscale=image_yscale*0.5
my_id.master=master 
my_id.shade=image_index
my_id.my_x=my_id.x-master.x
my_id.my_y=my_id.y-master.y
my_id=instance_create(x+image_xscale*4,y,object_index)
my_id.image_xscale=image_xscale*0.5
my_id.image_yscale=image_yscale*0.5
my_id.master=master 
my_id.shade=image_index
my_id.my_x=my_id.x-master.x
my_id.my_y=my_id.y-master.y
my_id=instance_create(x,y+image_xscale*4,object_index)
my_id.image_xscale=image_xscale*0.5
my_id.image_yscale=image_yscale*0.5
my_id.master=master 
my_id.shade=image_index
my_id.my_x=my_id.x-master.x
my_id.my_y=my_id.y-master.y
my_id=instance_create(x+image_xscale*4,y+image_xscale*4,object_index)
my_id.image_xscale=image_xscale*0.5
my_id.image_yscale=image_yscale*0.5
my_id.master=master 
my_id.shade=image_index
my_id.my_x=my_id.x-master.x
my_id.my_y=my_id.y-master.y
instance_destroy()
exit
}

start_x=0
start_y=0
repeat ((image_xscale)*(image_yscale))
{
my_id=instance_create(x+start_x*8,y+start_y*8,object_index)
my_id.image_xscale=1
my_id.image_yscale=1
my_id.master=master 
my_id.shade=image_index
my_id.my_x=my_id.x-master.x
my_id.my_y=my_id.y-master.y
if start_x<image_xscale-1 start_x+=1 else {start_x=0 start_y+=1}
}
instance_destroy()
