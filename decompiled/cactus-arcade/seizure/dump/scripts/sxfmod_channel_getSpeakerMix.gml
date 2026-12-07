/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_getSpeakerMix(channel,returnType);
===
argument0 = REAL - A channel handle
argument1 = REAL - The type of speaker levels to return
            0    - Front left
            1    - Front right
            2    - Center
            3    - Low Frequency
            4    - Back left
            5    - Back right
            6    - Side left
            7    - Side right
===
return = REAL - Depends on argument1, or -1 if failure.
===
//Com:
      (BETA NOTE):  I honestly have no idea what this function does at the
      moment (it's undocumented by FMOD).  This should be resolved in the near
      future.
      
      If this is the final release of SXMS and your seeing this note, tell
      me right away so I can fix it.
*/
return external_call(sxms.dll_sxfmod_channel_getSpeakerMix,argument0,argument1);
