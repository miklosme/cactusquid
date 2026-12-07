start_angle1=argument0
global.start_angle2=argument1
global.start_angle3=argument2
global.start_angle4=argument3
split1=argument4
global.split2=argument5
global.split3=argument6
global.split4=argument7

if split1>1 dir=270+start_angle1/2 else dir=270
repeat (split1)
{
my_id=instance_create(x+lengthdir_x(24,dir),y+lengthdir_y(24,dir),segment)
my_id.sprite_index=sp128
my_id.image_angle=dir
my_id.energie=30
my_id.split=1
my_id.dir=dir
my_id.master=id
my_id.length=24
my_id.my_x=my_id.x-x
my_id.my_y=my_id.y-y
if split1>1 dir-=start_angle1/(split1-1)
my_id.image_alpha=-1.5
}

with segment
{
if split=1
{
if global.split2>1 start_dir=global.start_angle2/2 else start_dir=0
repeat (global.split2)
{
my_id=instance_create(x+lengthdir_x(112,image_angle),y+lengthdir_y(112,image_angle),segment)
my_id.sprite_index=sp64
my_id.image_angle=start_dir
my_id.energie=20
my_id.master=id
my_id.length=112
my_id.split=2
my_id.dir=start_dir
if global.split2>1 start_dir-=global.start_angle2/(global.split2-1)
my_id.image_alpha=-2.5
}
}
}

with segment
{
if split=2
{
if global.split3>1 start_dir=global.start_angle3/2 else start_dir=0
repeat (global.split3)
{
my_id=instance_create(x+lengthdir_x(48,image_angle),y+lengthdir_y(48,image_angle),segment)
my_id.sprite_index=sp32
my_id.energie=4
my_id.length=48
my_id.image_angle=start_dir
my_id.master=id
my_id.split=3
my_id.dir=start_dir
if global.split3>1 start_dir-=global.start_angle3/(global.split3-1)
my_id.image_alpha=-3.5
}
}
}

with segment
{
if split=3
{
if global.split4>1 start_dir=global.start_angle4/2 else start_dir=0
repeat (global.split4)
{
my_id=instance_create(x+lengthdir_x(24,image_angle),y+lengthdir_y(24,image_angle),gun)
my_id.image_angle=start_dir
my_id.length=24
my_id.master=id
my_id.dir=start_dir
if global.split4>1 start_dir-=global.start_angle4/(global.split4-1)
my_id.image_alpha=-4.5
}
}
}

with segment depth=split
