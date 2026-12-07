import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileInputStream;
import org.lateralgm.components.impl.ResNode;
import org.lateralgm.file.GmFileReader;
import org.lateralgm.file.ProjectFile;

/** Loads a .gm6/.gmk/.gm81 with LateralGM's reader to check the project file is well-formed.
 *  Usage: java -cp lateralgm.jar:. LgmValidate <project-file> */
public class LgmValidate {
   public static void main(String[] args) throws Exception {
      System.setProperty("java.awt.headless", "true");
      File f = new File(args[0]).getAbsoluteFile();
      org.lateralgm.resources.library.LibManager.autoLoad();
      ProjectFile pf = new ProjectFile();
      ResNode root = new ResNode("Root", (byte) 0, null, null);
      try (BufferedInputStream in = new BufferedInputStream(new FileInputStream(f))) {
         GmFileReader.readProjectFile(in, pf, f.toURI(), root);
      }
      StringBuilder sb = new StringBuilder("LGM_OK");
      for (Object k : pf.resMap.keySet()) {
         Object v = pf.resMap.get(k);
         int n = (v instanceof java.util.Collection) ? ((java.util.Collection<?>) v).size() : -1;
         sb.append(' ').append(((Class<?>) k).getSimpleName()).append('=').append(n);
      }
      System.out.println(sb);
      System.exit(0);
   }
}
