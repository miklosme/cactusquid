/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_init(maxChannels,sxms.FMOD_INIT_,projectHandle);
===
argument0 = REAL - The maximum channels (including virtual)
argument1 = REAL - Any additional flags, multiple may be passed:  FMOD_INIT_
argument2 = REAL - (optional) The handle to your project, 0 to ignore
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      Argument0 is the number of channels total.  This means, the number of
      sounds you can play before channel cutting or stealing occurs.
      
      For the last argument, you can send the handle of your game to the
      dll so it will know when your game is in focus.
      
      This function is required before using most other functions.
*/
return external_call(sxms.dll_sxfmod_system_init,argument0,argument1,argument2);
