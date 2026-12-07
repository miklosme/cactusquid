// object vector_editor (index 10)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_id1=-200
// --- end code ---

// ===== EVENT: mouse global_left_pressed (type=6, subtype=53) =====
// --- code action ---
my_id=instance_create(mouse_x,mouse_y,vector_point)
my_id.target=my_id1
my_id1=my_id
// --- end code ---

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
if !instance_exists(center) instance_create(mouse_x,mouse_y,center)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
file=get_save_filename("textfiles|*.txt","untitled")
file+=".txt"
global.my_file=file_text_open_write(file)
with vector_point 
{
file_text_write_string(global.my_file,"draw_vertex(start_x+"+string(x-center.x)+"-argument3+random(argument3*2),start_y+"+string(y-center.y)+"-argument3+random(argument3*2))")
file_text_writeln(global.my_file)
}
file_text_close(global.my_file)
// --- end code ---
