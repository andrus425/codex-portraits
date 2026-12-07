using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
[assembly: AssemblyTitle("Codex Portrait Launcher")]
[assembly: AssemblyDescription("Reversible local portrait launcher for the installed Codex app")]
class Launcher {
    [STAThread] static void Main(string[] args) {
        try {
            string root = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);
            string action = args.Length == 0 ? "launch" : args[0].ToLowerInvariant();
            if (action != "launch" && action != "enable" && action != "disable" && action != "restore")
                throw new ArgumentException("Unknown portrait action");
            var start = new ProcessStartInfo("powershell.exe", "-NoLogo -NoProfile -ExecutionPolicy Bypass -File \"" + Path.Combine(root,"Dispatch.ps1") + "\" -Action " + action);
            start.UseShellExecute = false;
            start.CreateNoWindow = true;
            start.WorkingDirectory = root;
            Process.Start(start);
        } catch(Exception e) { MessageBox.Show(e.Message,"Codex portrait launcher"); }
    }
}
