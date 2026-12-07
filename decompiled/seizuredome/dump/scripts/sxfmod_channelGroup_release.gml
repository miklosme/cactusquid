/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channelGroup_release(group);
===
argument0 = REAL - A channel group handle
===
return = REAL - 1 Successful, or 0 if failure
===
//Com:
      Once you are done with a channel group, you can use this to remove
      it.  Once removed, the group handle cannot be used.  This also frees
      the related memory.
*/
return external_call(sxms.dll_sxfmod_channelGroup_release,argument0);
