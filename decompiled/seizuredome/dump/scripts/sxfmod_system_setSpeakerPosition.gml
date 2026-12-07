/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_setSpeakerPosition(sxms.FMOD_SPEAKER_,horizontal,vertical);
===
argument0 - REAL - The speaker to set position:  FMOD_SPEAKER_
argument1 - REAL - The X or left/right position, relative to user
argument2 - REAL - The Y or forward/backward position, relative to user
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      This allows you to set "where" a certian speaker type is placed
      relative to the user.  Example, if a front left speaker is actually
      behind where the user is currently sitting, you can set that.
      
      argument1 works similar to panning, where a negative value means the
      speaker is left of the user while a positive value means the speaker
      is to the right of the user. (-1.0 to 1.0)
      
      For argument2, a negative value means the speaker is behind the user
      while a positive value means the speaker is infront of the user.
      (-1.0 to 1.0)
*/
return external_call(sxms.dll_sxfmod_system_setSpeakerPosition,argument0,argument1,argument2);
