package
{
   import com.adobe.crypto.*;
   import flash.external.*;
   import flash.net.*;
   
   public class hi_score
   {
      
      public function hi_score()
      {
         super();
      }
      
      public static function submit(param1:String, param2:Number) : String
      {
         var request:URLRequest;
         var gameID:String = param1;
         var score:Number = param2;
         var strURI:String = ExternalInterface.call("getLittleServer");
         var nGameId:String = gameID;
         var nScore:Number = score;
         var nTime:Number = Number(ExternalInterface.call("getSrvrTime"));
         var strTime:String = nTime.toString();
         var strN1:String = strTime.substr(-3,3);
         var strN2:String = strTime.substr(-4,3);
         var n1:Number = Number(parseInt(strN1));
         var n2:Number = Number(parseInt(strN2));
         var nAlgo:Number = n1 * n2 * nScore + nScore;
         var strToPass:String = nGameId + "," + nScore + "," + nTime + "," + nAlgo;
         var encrypted_data:String = MD5.hash(strToPass);
         var submission_data:String = "score=" + nScore + "|gameId=" + nGameId + "|timestamp=" + nTime + "|key=" + encrypted_data;
         var variables:URLVariables = new URLVariables();
         variables.attr1 = submission_data;
         request = new URLRequest(strURI);
         request.data = variables;
         try
         {
            navigateToURL(request,"_self");
         }
         catch(e:Error)
         {
         }
         return submission_data;
      }
   }
}

