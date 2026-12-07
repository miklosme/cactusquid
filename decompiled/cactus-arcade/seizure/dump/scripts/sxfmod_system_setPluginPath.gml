/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_setPluginPath(filepath);
===
argument0 = STRING - Path where FMOD plugins are stored
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      This can be used to set the directory to load FMOD plugins from.  Mainly
      used before sxfmod_system_init() so the initialize function knows where
      to check for plugins.
*/
return external_call(sxms.dll_sxfmod_system_setPluginPath,argument0);
