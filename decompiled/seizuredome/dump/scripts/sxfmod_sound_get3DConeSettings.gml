/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_sound_get3DConeSettings(soundIndex,returnType);
===
argument0 = REAL - A sound index.
argument1 = REAL - The type of returned information
            0    - Inside cone angle
            1    - Outside cone angle
            2    - Outside volume
===
return = REAL - Depends on argument1, or -1 if failure
===
//Com:
      This is used to get the 3DConeSettings for the specified sound.
*/
return external_call(sxms.dll_sxfmod_sound_get3DConeSettings,argument0,argument1);
