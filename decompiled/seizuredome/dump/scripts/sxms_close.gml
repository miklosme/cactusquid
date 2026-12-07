/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxms_close();
===
No Arguments
===
return = NULL
===
//Com:
      Use this to remove the sxms object and clear Game Maker memory usage
      of SXMS.
      
      If you used FMOD, make sure to cleanup before calling this function.
*/
with (sxms) { instance_destroy(); };
object_event_clear(sxms,ev_create,0);
object_event_clear(sxms,ev_destroy,0);
object_set_persistent(sxms,0);
object_set_visible(sxms,1);
return 0;
