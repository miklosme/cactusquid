/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_recordStart(soundIndex,loop);
===
argument0 = REAL - The sound index to record into.
argument1 = REAL - Whether recording should loop when it hits the end of
                 - sound index.
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      This will start recording the current audio from the selected recording
      driver.  The recorded data will be stored in the sound index passed in
      argument0.
      
      If you want an "indefinate" recording, set the loop to 1 (or true).
      This will make the "recording cursor" go back to the beginning of
      the sound and continue recording.  This can be useful when you
      are just monitoring recorded data, rather than trying to capture it.
*/
return external_call(sxms.dll_sxfmod_system_recordStart,argument0,argument1);
