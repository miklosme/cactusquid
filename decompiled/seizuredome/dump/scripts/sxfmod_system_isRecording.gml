/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_isRecording();
===
No Arguments
===
return = REAL - Whether it's recording (1) or not (0), or -1 if failure.
===
//Com:
      This returns whether FMOD is currently recording or not.
*/
return external_call(sxms.dll_sxfmod_system_isRecording);
