my_id=instance_create(argument0,argument1,chainman)
master=my_id
my_id.master=-123
repeat (2)
{
my_id=instance_create(argument0,argument1,chainman)
my_id.master=master
master=my_id
}
