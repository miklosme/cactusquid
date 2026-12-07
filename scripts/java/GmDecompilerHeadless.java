import java.io.File;
import javax.swing.JTextField;

/** Headless driver for GMDecompiler (decompiled sources by Clam, via ButterscotchRunner/GMDecompilerDecompiled).
 *  GMDecompiler writes its output next to the input file, so callers must pass a copy of the exe
 *  that lives in a scratch directory. Usage: java GmDecompilerHeadless <copy-of-game.exe> */
public class GmDecompilerHeadless {
   public static void main(String[] args) throws Exception {
      System.setProperty("java.awt.headless", "true");
      if (args.length != 1) {
         System.err.println("usage: GmDecompilerHeadless <exe>");
         System.exit(2);
      }
      File src = new File(args[0]).getAbsoluteFile();
      GmDecompiler.sourceField = new JTextField(src.getPath());
      int idx = GmDecompilerCli.detectExeVersion(src);
      if (idx < 0) {
         System.err.println("could not detect exe version");
         System.exit(3);
      }
      System.out.println("exe version index " + idx);
      GmDecompilerCli.convertExe(src, idx);
      System.out.println("done");
   }
}
