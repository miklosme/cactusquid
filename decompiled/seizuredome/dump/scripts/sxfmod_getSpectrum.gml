/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_getSpectrum(slot);
===
argument0 = REAL - A value to pull from the visual array.
===
return = REAL - The percent of audio on the given slot, or -1 on failure.
===
//Com:
      Once you've filled the visual array in the DLL, you can pull the
      individual values using this function.  Just make sure that you don't
      try to pull from a non-existant slot.
      
      (Ex:  You fill a 64 slot array and then try to pull from slot 89)
      
      Check sxfmod_system_getSpectrum() for more information.
*/
return external_call(sxms.dll_sxfmod_getSpectrum,argument0);
