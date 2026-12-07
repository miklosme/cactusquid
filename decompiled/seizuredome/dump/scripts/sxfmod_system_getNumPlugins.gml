/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getNumPlugins(sxms.FMOD_PLUGINTYPE_);
===
argument0 = REAL - The type of plugins to get number of:  FMOD_PLUGINTYPE_
===
return = REAL - The number of plugins for a certian type, or -1 if failure.
===
//Com:
      The return value is the number of current plugins.
*/
return external_call(sxms.dll_sxfmod_system_getNumPlugins,argument0);
