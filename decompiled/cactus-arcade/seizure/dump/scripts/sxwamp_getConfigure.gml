/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxwamp_getConfigure(plugin);
===
argument0 = REAL - Whether to get input or output plugin configure
            0    - Input
            1    - Output
===
return = NULL
===
//Com:
      Brings up the plugins configure dialog.  Some plugins don't include
      much (if any) configuration setup.
*/
return external_call(sxms.dll_sxwamp_getConfigure,argument0);
