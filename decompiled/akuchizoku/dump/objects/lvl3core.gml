// object lvl3core (index 174)
// sprite: skl1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
// --- end code ---

// ===== EVENT: mouse right_button (type=6, subtype=1) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
file=get_save_filename("textfiles|*.txt","boss")
global.my_file=file_text_open_write(file)
with smallboss_edit 
{
file_text_write_string(global.my_file,"my_id=instance_create(x+"+string(x-lvl3core.x)+",y+"+string(y-lvl3core.y)+","+string(object_index)+") my_id.master=id my_id.my_x=my_id.x-x my_id.my_y=my_id.y-y my_id.sprite_index="+string(sprite_index))
file_text_writeln(global.my_file)
}
with bturret
{
file_text_write_string(global.my_file,"my_id=instance_create(x+"+string(x-lvl3core.x)+",y+"+string(y-lvl3core.y)+","+string(object_index)+") my_id.master=id my_id.my_x=my_id.x-x my_id.my_y=my_id.y-y")
file_text_writeln(global.my_file)
}
file_text_close(global.my_file)
// --- end code ---
