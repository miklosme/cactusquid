/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_sound_getDefaults(soundIndex,returnType);
===
argument0 = REAL - A sound index.
argument1 = REAL - The type of returned information
            0    - frequency
            1    - volume
            2    - pan setting
            3    - priority
===
return = REAL - Depends on argument1, or -2 if failure
===
//Com:
      Used to get the default settings of a sound.  Use argument1 to
      determine which type of information you want returned.
*/
return external_call(sxms.dll_sxfmod_sound_getDefaults,argument0,argument1);
