/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxms_create(filename,errorMessages);
===
argument0 = STRING - The path and filename of the SXMS-3.dll
argument1 = REAL - Whether FMOD error messages should display
===
return = REAL - An instance ID to the sxms object or -1 if failed
===
//Com:
      This should be used first to setup the SXMS-3.dll in Game Maker.
      
      Note that you MUST make a "dummy" object called sxms in order for this
      to work.  This script takes care of defining the object's parameters.
*/
if (instance_exists(sxms)) { return -1; };
object_set_persistent(sxms,1);
object_set_visible(sxms,0);

object_event_add(sxms,ev_create,0,'status = sxms_internal("'+string(argument0)+'",'+string(argument1)+');');
object_event_add(sxms,ev_destroy,0,'external_free(dll);');

return instance_create(0,0,sxms);
