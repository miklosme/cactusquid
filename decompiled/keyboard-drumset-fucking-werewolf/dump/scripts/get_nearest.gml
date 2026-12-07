global.temp=ds_list_create()
global.myx=x
global.myy=y
with argument0 {
ds_list_add(global.temp,point_distance(x,y,global.myx,global.myy))
}
ds_list_sort(global.temp,1)
//show_message(string(ds_list_find_value(global.temp,0))+", "+string(ds_list_find_value(global.temp,1)))
return ds_list_find_value(global.temp,1)
