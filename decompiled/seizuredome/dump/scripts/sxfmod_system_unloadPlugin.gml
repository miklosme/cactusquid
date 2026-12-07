/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_unloadPlugin(sxms.FMOD_PLUGINTYPE_,pluginIndex);
===
argument0 = REAL - The type of plugin:  FMOD_PLUGINTYPE_
argument1 = REAL - A plugin index to remove
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      This will remove the selected plugin from the selected type.
*/
return external_call(sxms.dll_sxfmod_system_unloadPlugin,argument0,argument1);
