// object downloader (index 17)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
//this is a simple mechanism to ask the user if he want to submit the score
send = show_question("Hello. would you like to send your score?")

//set score
score_send=0

//the url of the PHP file, it must contain the http://, or it won't work
url = "http://domain/file.php"

if ( send = 1)
{
 //get the name of the user
 name = get_string('Screen name?','')

 //build the url
 url = url+"?action=set&&name="+name+"&&score="+string(score_send)
 string_replace_all(url," ","%20")
 //call the file
 download_file(url,"result.txt")
}
// --- end code ---
