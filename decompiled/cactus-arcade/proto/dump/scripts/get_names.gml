i=0
my_file=file_text_open_read("names")
while !file_text_eof(my_file)
{
global.my_name[i]='"'+file_text_read_string(my_file)+'"'
global.names=i
i+=1
file_text_readln(my_file)
}
file_text_close(my_file)
