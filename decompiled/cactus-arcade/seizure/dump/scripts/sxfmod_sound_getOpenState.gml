/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_sound_getOpenState(soundIndex,returnType);
===
argument0 = REAL - A sound index.
argument1 = REAL - The type of return information.
            0    - The open status:  FMOD_OPENSTATE_
            1    - Percent Buffered:
            2    - The starving state (read comments)
===
return = REAL - Depends on argument1, or -1 if failure
===
//Com:
      This allows you to check the current state of the indicated sound.  The
      starving state is when a stream has decoded more than the stream
      file buffer has ready for it.  If will return either TRUE or FALSE.
*/
return external_call(sxms.dll_sxfmod_sound_getOpenState,argument0,argument1);
