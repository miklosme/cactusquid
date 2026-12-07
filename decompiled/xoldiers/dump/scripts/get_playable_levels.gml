i=0
saved[i]=file_find_first(working_directory+"\*.xpl",fa_hidden)
saved[i]=string_replace(saved[i],".xpl","")
while string_length(saved[i])>0
{
i+=1
saved[i]=file_find_next()
saved[i]=string_replace(saved[i],".xpl","")
}
//i-=1
number=i
i=0
file_find_close()
