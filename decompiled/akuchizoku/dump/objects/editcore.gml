// object editcore (index 25)
// sprite: sprite28
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
// --- end code ---

// ===== EVENT: collision with editcore (type=4, subtype=25) =====
// --- code action ---
if id>other.id instance_destroy()
// --- end code ---

// ===== EVENT: mouse right_button (type=6, subtype=1) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: keypress F1 (type=9, subtype=112) =====
// --- code action ---
with piece instance_destroy()
with skeleton instance_destroy()
test_file=get_open_filename("Textfiles|*.*","enemy")
if test_file="" exit
my_file=file_text_open_read(test_file)
my_string=""
while !file_text_eof(my_file)
{
my_string+=file_text_read_string(my_file)
my_string+=" "
file_text_readln(my_file)
}
execute_string(my_string)
my_string=""
file_text_close(my_file)
with piece hit=1
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
my_file=get_save_filename('textfiles|*.txt',"untitled")
if my_file="" exit
global.write_file=file_text_open_write(my_file)
global.my_x=x
global.my_y=y
with piece
{
file_text_write_string(global.write_file,"my_id=instance_create(x+"+string(x-global.my_x)+",y+"+string(y-global.my_y)+","+string(object_index)+")")
file_text_writeln(global.write_file)
file_text_write_string(global.write_file,"my_id.image_xscale="+string(image_xscale))
file_text_writeln(global.write_file)
file_text_write_string(global.write_file,"my_id.image_yscale="+string(image_yscale))
file_text_writeln(global.write_file)
file_text_write_string(global.write_file,"my_id.master=id")
file_text_writeln(global.write_file)
file_text_write_string(global.write_file,"my_id.my_x=my_id.x-x")
file_text_writeln(global.write_file)
file_text_write_string(global.write_file,"my_id.my_y=my_id.y-y")
file_text_writeln(global.write_file)
file_text_write_string(global.write_file,"my_id.shade="+string(shade))
file_text_writeln(global.write_file)
}
with skeleton
{
file_text_write_string(global.write_file,"my_id=instance_create(x+"+string(x-global.my_x)+",y+"+string(y-global.my_y)+","+string(object_index)+")")
file_text_writeln(global.write_file)
file_text_write_string(global.write_file,"my_id.master=id")
file_text_writeln(global.write_file)
file_text_write_string(global.write_file,"my_id.my_x=my_id.x-x")
file_text_writeln(global.write_file)
file_text_write_string(global.write_file,"my_id.my_y=my_id.y-y")
file_text_writeln(global.write_file)
file_text_write_string(global.write_file,"my_id.image_index="+string(image_index))
file_text_writeln(global.write_file)
}
file_text_close(global.write_file)
// --- end code ---
