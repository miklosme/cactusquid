/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_sound_getFormat(soundIndex,returnType);
===
argument0 = REAL - A sound index.
argument1 = REAL - The type of information to return.
            0    - File format:  FMOD_SOUND_TYPE_
            1    - Sound format:  FMOD_SOUND_FORMAT_
            2    - Number of 'sound channels' (1 = mono, 2 = stereo)
            3    - Number of bits per sample
===
return = REAL - Depends on argument1, or -1 if failure
===
//Com:
      This will return various format information about the specified
      sound.
*/
return external_call(sxms.dll_sxfmod_sound_getFormat,argument0,argument1);
