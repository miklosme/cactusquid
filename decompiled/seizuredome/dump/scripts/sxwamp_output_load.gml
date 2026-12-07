/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxwamp_output_load(filename);
===
argument0 = STRING - The filepath and name of a winamp output plugin
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      Use this to load an output plugin.  This should be done before loading
      an input plugin.
*/
return external_call(sxms.dll_sxwamp_output_load,argument0);
