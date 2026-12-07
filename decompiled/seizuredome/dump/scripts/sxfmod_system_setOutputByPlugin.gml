/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_setOutputByPlugin(pluginIndex);
===
argument0 = REAL - The index of a loaded output plugin.
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      Use this to select a output plugin for FMOD.  You must have previously
      loaded a plugin before it can be referenced by this function.
      
      If this isn't called, sxfmod_system_init() takes care of it for you.
      This can only be used before sxfmod_system_init() is called.
*/
return external_call(sxms.dll_sxfmod_system_setOutputByPlugin,argument0);
