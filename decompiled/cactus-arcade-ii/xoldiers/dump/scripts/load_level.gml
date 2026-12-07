global.levelstring2=global.levelstring
repeat string_length(global.levelstring)*(1/8)
{
my_x=string_copy(global.levelstring,1,3)
my_y=string_copy(global.levelstring,4,3)
my_obj=string_copy(global.levelstring,7,2)
instance_create(real(my_x),real(my_y),real(my_obj))
global.levelstring=string_delete(global.levelstring,1,8)
}
global.levelstring=global.levelstring2
