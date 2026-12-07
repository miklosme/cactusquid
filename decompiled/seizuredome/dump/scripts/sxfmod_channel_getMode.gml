/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_getMode(channel);
===
argument0 = REAL - A channel handle
===
return = REAL - The modes for the channel, or -1 if failure.
===
//Com:
      Since multiple modes can be set to a single channel, you will have
      to check the return flags by using the bitwise 'AND' symbol.
      
      ex: if (sxfmod_channel_getMode(0) & FMOD_LOOP_OFF) { }
      
      That would check to see if the FMOD_LOOP_OFF flag was found.
*/
return external_call(sxms.dll_sxfmod_channel_getMode,argument0);
