using System;using System.Collections.Generic;using System.Diagnostics;using System.Runtime.InteropServices;using System.Text;using System.Threading;
public static class PortraitPetWindows {
 public delegate bool Callback(IntPtr h,IntPtr p);
 [DllImport("user32.dll")]static extern bool EnumWindows(Callback f,IntPtr p);
 [DllImport("user32.dll")]static extern uint GetWindowThreadProcessId(IntPtr h,out uint p);
 [DllImport("user32.dll")]static extern bool IsIconic(IntPtr h);
 [DllImport("user32.dll")]static extern bool IsWindowVisible(IntPtr h);
 [DllImport("user32.dll")]static extern IntPtr GetWindowLongPtr(IntPtr h,int i);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern int GetClassName(IntPtr h,StringBuilder s,int n);
 [DllImport("user32.dll")]static extern bool ShowWindowAsync(IntPtr h,int n);
 static bool Alive(int pid){try{return !Process.GetProcessById(pid).HasExited;}catch{return false;}}
 static string Snapshot(int pid){var windows=new List<string>();int count=0,min=0,visible=0;EnumWindows((h,p)=>{uint id;GetWindowThreadProcessId(h,out id);if(id!=pid)return true;var c=new StringBuilder(128);GetClassName(h,c,128);long ex=GetWindowLongPtr(h,-20).ToInt64();if(c.ToString()!="Chrome_WidgetWin_1"||(ex&0x40000)==0)return true;bool m=IsIconic(h),v=IsWindowVisible(h);count++;if(m)min++;if(v&&!m)visible++;windows.Add("{\"handle\":"+h.ToInt64()+",\"minimized\":"+(m?"true":"false")+",\"visible\":"+(v?"true":"false")+"}");return true;},IntPtr.Zero);return "{\"processAlive\":"+(Alive(pid)?"true":"false")+",\"mainCount\":"+count+",\"allMinimized\":"+(count>0&&min==count?"true":"false")+",\"visibleMainCount\":"+visible+",\"windows\":["+String.Join(",",windows.ToArray())+"]}";}
 public static int Main(string[] a){if(a.Length<2)return 2;int pid;if(!Int32.TryParse(a[1],out pid)||pid<=0)return 2;
  if(a[0]=="snapshot"){Console.WriteLine(Snapshot(pid));return 0;}
  // Test-only actions require an explicit handle owned by the verified app PID.
  if(a[0]=="minimize"||a[0]=="restore"||a[0]=="maximize"){long id;if(a.Length!=3||!Int64.TryParse(a[2],out id))return 2;uint owner;GetWindowThreadProcessId(new IntPtr(id),out owner);if(owner!=pid)return 3;ShowWindowAsync(new IntPtr(id),a[0]=="minimize"?6:a[0]=="maximize"?3:9);return 0;}
  if(a[0]!="watch"||a.Length!=3)return 2;int parent;if(!Int32.TryParse(a[2],out parent))return 2;
  string previous=null;while(Alive(parent)){string s=Snapshot(pid);if(s!=previous){Console.WriteLine(s);Console.Out.Flush();previous=s;}if(!Alive(pid))break;Thread.Sleep(120);}return 0;
 }
}
