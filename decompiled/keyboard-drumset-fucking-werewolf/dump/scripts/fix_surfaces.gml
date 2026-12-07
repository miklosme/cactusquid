// fix_surfaces([dllpath]) - Initializes Surface Fix and fixes the surface functions.
//
// Argument 1 (dllpath, optional) - The path to the DLL file.
//                                  If this is not specified, it is assumed to be "SurfaceFix.dll".

var dllpath;

// Get the path to the DLL file
if (is_real(argument0))
{
    dllpath = "SurfaceFix.dll";
}
else
{
    dllpath = argument0;
}

// Define functions
global.__SFIX_FixSurfaces               = external_define(dllpath, "FixSurfaces", dll_cdecl, ty_real, 0);
global.__SFIX_ClearDepthBuffer          = external_define(dllpath, "ClearDepthBuffer", dll_cdecl, ty_real, 0);
global.__SFIX_GetCurrentSurface         = external_define(dllpath, "GetCurrentSurface", dll_cdecl, ty_real, 0);
global.__SFIX_SurfaceToString           = external_define(dllpath, "SurfaceToString", dll_cdecl, ty_string, 2, ty_real, ty_real);
global.__SFIX_SurfaceFromString         = external_define(dllpath, "SurfaceFromString", dll_cdecl, ty_real, 2, ty_real, ty_string);
global.__SFIX_WriteSurfaceToBinaryFile  = external_define(dllpath, "WriteSurfaceToBinaryFile", dll_cdecl, ty_real, 2, ty_real, ty_real);
global.__SFIX_ReadSurfaceFromBinaryFile = external_define(dllpath, "ReadSurfaceFromBinaryFile", dll_cdecl, ty_real, 2, ty_real, ty_real);
global.__SFIX_ChangeDepthBuffer         = external_define(dllpath, "ChangeDepthBuffer", dll_cdecl, ty_real, 1, ty_real);
global.__SFIX_EnableDepthWriting        = external_define(dllpath, "EnableDepthWriting", dll_cdecl, ty_real, 1, ty_real);

// Define constants
globalvar df_binary, df_text;
df_binary = 0;
df_text = 1;

// Call the initialization function
external_call(global.__SFIX_FixSurfaces);
