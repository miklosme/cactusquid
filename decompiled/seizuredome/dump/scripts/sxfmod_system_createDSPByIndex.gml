/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_createDSPByIndex(pluginIndex,DSPIndex);
===
argument0 = REAL - The plugin index
argument1 = REAL - An index number for the created DSP
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      When you load a plugin via sxfmod_system_loadPlugin, you can turn it
      into a DSP by passing the plugin's index to this function.
      
      The second argument is the index to set the created DSP on. 
*/
return external_call(sxms.dll_sxfmod_system_createDSPByIndex,argument0,argument1);
