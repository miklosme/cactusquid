/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_sound_getTag(soundIndex,tag,returnType);
===
argument0 = REAL - A sound index.
argument1 = REAL - The tag number to get.
argument2 = REAL - The type of information returned about the selected tag.
            0    - Tag type:  FMOD_TAGTYPE_
            1    - Tag data type:  FMOD_TAGDATATYPE_
            2    - Tag's title (Like "TITLE" or "ARTIST")
            3    - Tag's information (like "My Song" or "Mr. Jay")
            4    - Whether the tag has been updated since last check
===
return = STRING - Depends on argument2, or "" (blank) if failure
===
//Com:
      When checking the tag type, remember that the return is STRING.  So
      make sure to real the return before comparing against the
      FMOD_TAGTYPE constants.  This also goes for the tag data type.
      
      Note that if your checking if the tag was updated, do that first.
      Example, before pulling any other info, check the updated call.
      This is because if you call any other information, then check
      to see it was updated, it will always return FALSE since you
      pull other information previous to the updated check.
      
      The FMOD_TAGDATATYPE_ return isn't really important and more for just
      informational purposes.  The conversion to string is already taken
      care of via the SXMS-3.dll
*/
return external_call(sxms.dll_sxfmod_sound_getTag,argument0,argument1,argument2);
