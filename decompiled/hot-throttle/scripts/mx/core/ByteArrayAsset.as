package mx.core
{
   import flash.utils.ByteArray;
   
   use namespace mx_internal;
   
   public class ByteArrayAsset extends ByteArray implements IFlexAsset
   {
      
      mx_internal static const VERSION:String = "3.4.1.10084";
      
      public function ByteArrayAsset()
      {
         super();
      }
   }
}

