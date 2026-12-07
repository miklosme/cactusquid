/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxms_create();
===
No Arguments
===
return = REAL - Whether successful (1) or failed (0).
===
//Com:
      This creates a system object.  A system object MUST be created before
      using any of fmod's abilites (including initialize).
      
      Multiple system objects can be made by using sxfmod_system_setCurrent
      to switch.  You can have up to three system objects running, but
      generally, only one is needed.
*/
return external_call(sxms.dll_sxfmod_system_create);
