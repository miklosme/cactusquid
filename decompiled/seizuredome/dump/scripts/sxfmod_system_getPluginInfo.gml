/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getPluginInfo(sxms.FMOD_PLUGINTYPE_,pluginIndex,returnType);
===
argument0 = REAL - The type of plugin:  FMOD_PLUGINTYPE_
argument1 = REAL - A plugin index to get info from
argument2 = REAL - The type of returned information
            0    - Plugin's Name
            1    - Plugin's Version
===
return = STRING - Depends on argument2, or "" (blank) if failure
===
//Com:
      The return value is either the plugin's name or it's version number,
      depending on the setting for argument2.
*/
return external_call(sxms.dll_sxfmod_system_getPluginInfo,argument0,argument1,argument2);
