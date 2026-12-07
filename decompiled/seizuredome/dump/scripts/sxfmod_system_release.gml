/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_release();
===
No Arguments
===
return = REAL - Whether successful (1) or failed (0).
===
//Com:
      This releases the current system object.  Once you do this, the system
      object is destroyed and cannot be used.  You can, however, create a
      new system object if needed.
      
      Note that this function automatically calls sxfmod_system_close to
      shutdown the FMOD system before releasing the object.
      
      Make sure to cleanup after yourself when your done using FMOD, as
      the sxms_close() script doesn't do this.
*/
return external_call(sxms.dll_sxfmod_system_release);
