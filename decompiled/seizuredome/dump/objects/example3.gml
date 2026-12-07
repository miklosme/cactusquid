// object example3 (index 30)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
//Create SXMS
sxms_create(working_directory+"\SXMS-3.dll",1);

//Create the system
sxfmod_system_create();
//Set the output mode to WINMM
sxfmod_system_setOutput(sxms.FMOD_OUTPUTTYPE_WINMM);
//Initialize SXMS normally with 4 channels
sxfmod_system_init(4,sxms.FMOD_INIT_NORMAL,0);

//This is only needed for passworded FSB, otherwise you don't need this
sxms.FMOD_CREATESOUNDEXINFO[15] = "MyPassword";

//Since we are using a password, we need to set argument2 to 1.  Otherwise this would be 0
sxfmod_system_createSound(working_directory+"\bank.fsb",sxms.FMOD_SOFTWARE|sxms.FMOD_2D,1,0);

//Pull Subsounds from the FSB:  Argument order is:
//Sound Index of FSB, SubSound 'Track' in FSB, Sound Index to put subsound in
sxfmod_sound_getSubSound(0,0,1);
sxfmod_sound_getSubSound(0,1,2);
sxfmod_sound_getSubSound(0,2,3);
sxfmod_sound_getSubSound(0,3,4);
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_text(0,0,"Press 1-4 for sound effects");
// --- end code ---

// ===== EVENT: keypress 4 (type=9, subtype=52) =====
// --- code action ---
//play sound 4
sxfmod_system_playSound(4,sxms.FMOD_CHANNEL_FREE,0);
// --- end code ---

// ===== EVENT: keypress 3 (type=9, subtype=51) =====
// --- code action ---
//play sound 3
sxfmod_system_playSound(3,sxms.FMOD_CHANNEL_FREE,0);
// --- end code ---

// ===== EVENT: keypress 2 (type=9, subtype=50) =====
// --- code action ---
//play sound 2
sxfmod_system_playSound(2,sxms.FMOD_CHANNEL_FREE,0);
// --- end code ---

// ===== EVENT: keypress 1 (type=9, subtype=49) =====
// --- code action ---
//play sound 1
sxfmod_system_playSound(1,sxms.FMOD_CHANNEL_FREE,0);
// --- end code ---
