dll = "downloaddll.dll"

global.DownloadFile = external_define(dll, "DownloadFile", dll_stdcall, ty_real, 2, ty_string, ty_string);
return external_call(global.DownloadFile, string(argument0), argument1);
external_free(dll)
