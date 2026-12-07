//Load a sound in ogg or wav format into memory

/*
argument0: filename
*/

/*
return: sound handle if successful or "0" as string else
*/

if is_real(argument0) then return "0"
return external_call(global.dll_SS_LoadSound,argument0);


