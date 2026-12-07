/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_sound_getMode(soundIndex);
===
argument0 = REAL - A sound index.
===
return = REAL - The modes set for the sound, or -1 if failure.
===
//Com:
      Since a sound can have multiple modes set to it, you will need to check
      the return using the bitwise 'AND' symbol.
      
      EX:  if (sxfmod_sound_getMode(0) & FMOD_LOOP_OFF) { }
      
      That would check to see if FMOD_LOOP_OFF was one of the returned
      modes.
*/
return external_call(sxms.dll_sxfmod_sound_getMode,argument0);
