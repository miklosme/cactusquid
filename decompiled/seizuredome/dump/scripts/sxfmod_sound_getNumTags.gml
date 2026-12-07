/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_sound_getNumTags(soundIndex,returnType);
===
argument0 = REAL - A sound index.
argument1 = REAL - The type of returned information.
            0    - Total number of tags
            1    - The number of updated tags since last call
===
return = REAL - Depends on argument1, or -1 if failure
===
//Com:
      You can use this to get the number of internal tags in the specified
      sound.  If you wish to only get the number of "updated" tags since
      last checking, pass a 1 for argument1.
*/
return external_call(sxms.dll_sxfmod_sound_getNumTags,argument0,argument1);
