i=0
saved[i]=file_find_first(working_directory+"\*.xol",fa_hidden)
saved[i]=string_replace(saved[i],".xol","")
while string_length(saved[i])>0
{
i+=1
saved[i]=file_find_next()
saved[i]=string_replace(saved[i],".xol","")
}
//i-=1
number=i
i=0
file_find_close()
