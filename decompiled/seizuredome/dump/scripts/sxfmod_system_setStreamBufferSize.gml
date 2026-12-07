/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_setStreamBufferSize(bufferSize,sxms.FMOD_TIMEUNIT_);
===
argument0 = REAL - The file buffer size.
argument1 = REAL - File buffer size time unit:  FMOD_TIMEUNIT_
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      This can be used to change the buffer sizes for streams.
      
      Note:  This doesn't effect streams that were created with the
      FMOD_OPENUSER flag.  Also, this function doesn't affect latency
      in playback.  All streams are pre-buffered before play.
*/
return external_call(sxms.dll_sxfmod_system_setStreamBufferSize,argument0,argument1);
