if argument0>999
{
thestring=string(argument0)
thestring=string_insert(",",thestring,string_length(thestring)-2)
return thestring
}
else return string(argument0)
