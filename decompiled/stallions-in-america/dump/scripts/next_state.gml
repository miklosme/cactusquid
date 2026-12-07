state=round(random(ds_list_size(global.statelist)))
next=ds_list_find_value(global.statelist,state)
ds_list_delete(global.statelist,state)
return string_upper(next)
