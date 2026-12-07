// object visual2 (index 25)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
face = surface_create(400,200);
buffer = surface_create(400,200);
surface_set_target(buffer);
draw_rectangle_color(0,0,400,200,c_black,c_black,c_black,c_black,0);
surface_reset_target();
surface_set_target(face);
draw_rectangle_color(0,0,400,200,c_black,c_black,c_black,c_black,0);
surface_reset_target();
alarm[0] = 1; alarm[2] = 1;
col = make_color_hsv(200,255,255); al = 1;
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
surface_free(face);
surface_free(buffer);
// --- end code ---

// ===== EVENT: alarm[2] (type=2, subtype=2) =====
// --- code action ---
al -= 0.01;
if (al > 0) { alarm[2] = 1; } else { al = 0; };
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
surface_set_target(face);
draw_rectangle_color(0,0,400,200,c_black,c_black,c_black,c_black,0);
draw_surface_ext(buffer,0,-1,1,1,0,c_white,0.98);
sxfmod_system_getSpectrumStereo(512,sxms.FMOD_DSP_FFT_WINDOW_RECT);
var count; count = 0;
while (count < 40) {
      level = sxfmod_getSpectrum(count);
      makecol = make_color_hsv(200,255,255*level);
      draw_rectangle_color(count*10,200-level*200,10+count*10,200,makecol,makecol,makecol,makecol,0);
      draw_rectangle_color(count*10,200-level*200,10+count*10,200,col,col,col,col,1);
      makecol = make_color_hsv(200,0,255*level);
      if (count < 20) { draw_circle_color(390-count*20,0,level*200,makecol,makecol,0); };
      count += 1;
};
surface_reset_target();
surface_copy(buffer,0,0,face);
alarm[0] = 1;
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_rectangle_color(0,100,400,300,c_black,c_black,c_black,c_black,0);
draw_surface_ext(buffer,0,100,1,1,0,c_white,1);
draw_set_alpha(al*0.5);
draw_rectangle_color(0,280,400,300,c_black,c_black,c_black,c_black,0);
draw_set_alpha(1);
draw_text_color(10,280,"Nightly Storm",c_white,c_white,c_white,c_white,al);
// --- end code ---
