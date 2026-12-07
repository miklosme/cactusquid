/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getChannel(channel);
===
argument0 = REAL - A channel to get a channel handle from.
===
return = REAL - The channel 'handle' used for a specifc channel.
===
//Com:
      If you know the physical channel a sound is playing on, you can use
      this function to get the channel 'handle'.
      
      Normally, all sounds played will return a channel handle, so you
      shouldn't need to call this function.
*/
return external_call(sxms.dll_sxfmod_system_getChannel,argument0);
