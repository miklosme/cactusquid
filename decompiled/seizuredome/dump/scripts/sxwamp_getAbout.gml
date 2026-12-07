/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxwamp_getAbout(plugin);
===
argument0 = REAL - Whether to get input or output plugin about
            0    - Input
            1    - Output
===
return = NULL
===
//Com:
      Brings up the plugins about dialog.  Some plugins might not include
      an about dialog.
*/
return external_call(sxms.dll_sxwamp_getAbout,argument0);
