/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_close();
===
No Arguments
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      This will close down the FMOD system.  However, the FMOD system object
      will remain for later use.  If you want to free the system object, use
      sxfmod_system_release().
*/
return external_call(sxms.dll_sxfmod_system_close);
