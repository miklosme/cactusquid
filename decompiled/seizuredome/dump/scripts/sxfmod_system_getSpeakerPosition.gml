/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getSpeakerPosition(sxms.FMOD_SPEAKER_,returnType);
===
argument0 - REAL - The speaker to get position:  FMOD_SPEAKER_
argument1 - REAL - The type of return
            0    - Returns the X or left/right position
            1    - Returns the Y or forward/backward position
===
return = REAL - Depends on argument1, or -255 if failure.
===
//Com:
      This returns the position of the select speaker.
*/
return external_call(sxms.dll_sxfmod_system_getSpeakerPosition,argument0,argument1);
