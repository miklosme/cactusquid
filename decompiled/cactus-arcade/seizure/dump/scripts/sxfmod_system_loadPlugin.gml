/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_loadPlugin(filename);
===
argument0 = STRING - Path and filename of a FMOD plugin to load.
===
return = REAL - The plugin index and type, or -1 if failed (check comments)
===
//Com:
      Use this function to load an external FMOD plugin.  The return value
      will be negative if fails, otherwise it will be a positive value.
      
      This function will update the sxms.array[] with the current plugin
      index and the plugin type.  So check this array after calling this
      function for those values.
      
      sxms.array[0] = Plugin Index
      sxms.array[1] = Plugin Type
      
      The type of plugins are:
      0 - Output Plugin
      1 - Codec Plugin
      2 - DSP Plugin
*/
var val; val = external_call(sxms.dll_sxfmod_system_loadPlugin,argument0);
if (val > 0) { sxms.array[0] = val div 10; sxms.array[1] = val mod 10; };
return val;
