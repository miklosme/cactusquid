// object example1 (index 20)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
//Create the SXMS engine and have internal error checking enabled
//Make sure you have a "dummy" object called sxms before calling this
sxms_create(working_directory+"\SXMS-3.dll",1);
//Setup the easy scripts
//The argument is the number of max channels
sxeasy_init(1);

/*==The following is just for example drawing purposes*/
        font = font_add("verdana",10,0,0,0,255);
        drawSlot = -1;
        drawLength = 0;
        drawFormat = 0;

        typeA[0] = "UNKNOWN";
        typeA[1] = "AAC";
        typeA[2] = "AIFF";
        typeA[3] = "ASF";
        typeA[5] = "CDDA";
        typeA[6] = "DLS";
        typeA[7] = "FLAC";
        typeA[8] = "FSB";
        typeA[10] = "IT";
        typeA[11] = "MIDI";
        typeA[12] = "MOD";
        typeA[13] = "MPEG";
        typeA[14] = "OGGVORBIS";
        typeA[15] = "PLAYLIST";
        typeA[16] = "RAW";
        typeA[17] = "S3M";
        typeA[18] = "SF2";
        typeA[19] = "USER";
        typeA[20] = "WAV";
        typeA[21] = "XM";
/*==*/
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_font(font);
if (sxms.easyChannel > -1) {
   var drawTime, percent; drawTime = sxfmod_channel_getPosition(sxms.easyChannel,sxms.FMOD_TIMEUNIT_MS);
   draw_text(0,0,"Song: "+filename_name(sxms.easyFile));
   draw_text(0,20,"Pos (MS): "+string(drawTime)+"/"+string(drawLength)+" - ("+correctTime(drawTime)+"/"+drawLengthFix+")");
   draw_text(0,40,"Type: "+string(drawFormat)+" - "+typeA[drawFormat]);
   draw_line_color(20,60,20,80,c_black,c_black);
   draw_line_color(380,60,380,80,c_black,c_black);
   percent = drawTime/drawLength;
   draw_line_color(20,70,20+round(360*percent),70,c_black,c_black);
   draw_text(24+round(300*percent),70,string(percent*100)+"%");
} else {
  draw_text(0,0,"Press 'P' to load and play a song.");
  draw_text(0,20,"Press 'S' to stop a currently playing song.");
  draw_text(0,40,"Press '1..3' to show a visual, or '0' to remove.");
};
// --- end code ---

// ===== EVENT: keypress S (type=9, subtype=83) =====
// --- code action ---
//This stops all current songs using easy scripts
sxeasy_stop();
// --- end code ---

// ===== EVENT: keypress P (type=9, subtype=80) =====
// --- code action ---
//Play a song, since we are passing "dialog" as argument0, it will
//automatically bring up an "open filename" dialog
//The second argument are additional flags for the song
sxeasy_play("dialog",sxms.FMOD_ACCURATETIME | sxms.FMOD_LOOP_OFF,0);
//Set the volume to 100%
sxeasy_setVolume(1);
/*==The following is just for example drawing purposes*/
        drawLength = sxfmod_sound_getLength(0,sxms.FMOD_TIMEUNIT_MS);
        drawLengthFix = correctTime(drawLength);
        drawFormat = sxfmod_sound_getFormat(0,0);
        constant.visualreset = 1;
/*==*/

/*Ignore the items below*/
/*sxfmod_system_setStreamBufferSize(64*1024,sxms.FMOD_TIMEUNIT_RAWBYTES);*/
/*http://64.236.34.97:80/stream/1002*/
// --- end code ---
