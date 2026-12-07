// Generated from decompiled/hot-throttle/scripts/hi_score.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { ExternalInterface, MD5, URLRequest, URLVariables, as3String, navigateToURL } from "@cactusquid/flixel";

export class hi_score {
  static toString(): string { return "[class hi_score]"; }
  constructor() {
  }
  public static submit(param1: any, param2: any): any {
    if (param1 != null && typeof param1 !== "string") param1 = as3String(param1);
    var request: any = null;
    var gameID: any = param1;
    var score: any = param2;
    var strURI: any = ExternalInterface.call("getLittleServer");
    var nGameId: any = gameID;
    var nScore: any = score;
    var nTime: any = Number(ExternalInterface.call("getSrvrTime"));
    var strTime: any = nTime.toString();
    var strN1: any = strTime.substr(-3, 3);
    var strN2: any = strTime.substr(-4, 3);
    var n1: any = Number(parseInt(strN1));
    var n2: any = Number(parseInt(strN2));
    var nAlgo: any = n1 * n2 * nScore + nScore;
    var strToPass: any = nGameId + "," + nScore + "," + nTime + "," + nAlgo;
    var encrypted_data: any = MD5.hash(strToPass);
    var submission_data: any = "score=" + nScore + "|gameId=" + nGameId + "|timestamp=" + nTime + "|key=" + encrypted_data;
    var variables: any = new (URLVariables as any)();
    variables.attr1 = submission_data;
    request = new (URLRequest as any)(strURI);
    request.data = variables;
    try {
      navigateToURL(request, "_self");
    } catch (e: any) {
    }
    return submission_data;
  }
}
