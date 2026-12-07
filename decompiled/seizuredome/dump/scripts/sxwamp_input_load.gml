/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxwamp_input_load(filename);
===
argument0 = STRING - The filepath and name of a winamp input plugin
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      Use this to load an input plugin.
      
      Note:  You must load an output plugin before loading an input plugin.
      This is because the input plugin needs to set settings to the output
      plugin.  Otherwise, "An Unexpected Error" will occur.
*/
return external_call(sxms.dll_sxwamp_input_load,argument0);
