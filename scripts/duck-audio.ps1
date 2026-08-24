# Baja (o restaura) el volumen de todas las sesiones de audio activas
# del sistema, excepto las del propio proceso de Ancla (electron.exe).
# Usa el Core Audio API de Windows (IAudioSessionManager2) via COM.
#
# Uso: duck-audio.ps1 -Level 0.2   (0.0 = silencio total, 1.0 = volumen normal)

param(
  [Parameter(Mandatory = $true)][double]$Level,
  [string]$ExcludeProcessName = 'electron'
)

Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;

[Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IMMDeviceEnumerator {
  int P1(); // EnumAudioEndpoints
  int GetDefaultAudioEndpoint(int dataFlow, int role, out IMMDevice ppDevice);
}

[Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IMMDevice {
  int Activate(ref Guid iid, int dwClsCtx, IntPtr pActivationParams, [MarshalAs(UnmanagedType.IUnknown)] out object ppInterface);
}

[Guid("77AA99A0-1BD6-484F-8BC7-2C654C9A9B6F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IAudioSessionManager2 {
  int P1(); // GetAudioSessionControl
  int P2(); // GetSimpleAudioVolume
  int GetSessionEnumerator(out IAudioSessionEnumerator SessionEnum);
}

[Guid("E2F5BB11-0570-40CA-ACDD-3AA01277DEE8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IAudioSessionEnumerator {
  int GetCount(out int SessionCount);
  int GetSession(int SessionCount, out IAudioSessionControl2 Session);
}

[Guid("BFB7FF88-7239-4FC9-8FA2-07C950BE9C6D"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IAudioSessionControl2 {
  int P1();  // GetState
  int P2();  // GetDisplayName
  int P3();  // SetDisplayName
  int P4();  // GetIconPath
  int P5();  // SetIconPath
  int P6();  // GetGroupingParam
  int P7();  // SetGroupingParam
  int P8();  // RegisterAudioSessionNotification
  int P9();  // UnregisterAudioSessionNotification
  int P10(); // GetSessionIdentifier
  int P11(); // GetSessionInstanceIdentifier
  int GetProcessId(out int pRetVal);
}

[Guid("87CE5498-68D6-44E5-9215-6DA47EF883D8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface ISimpleAudioVolume {
  int SetMasterVolume(float fLevel, ref Guid EventContext);
  int GetMasterVolume(out float pfLevel);
}

public class AudioDucker {
  public static int Run(float level, string excludeName) {
    var enumeratorType = Type.GetTypeFromCLSID(new Guid("BCDE0395-E52F-467C-8E3D-C4579291692E"));
    var enumerator = (IMMDeviceEnumerator)Activator.CreateInstance(enumeratorType);

    IMMDevice device;
    enumerator.GetDefaultAudioEndpoint(0, 0, out device); // eRender, eConsole

    Guid iidSessionManager2 = typeof(IAudioSessionManager2).GUID;
    object mgrObj;
    device.Activate(ref iidSessionManager2, 0, IntPtr.Zero, out mgrObj);
    var mgr = (IAudioSessionManager2)mgrObj;

    IAudioSessionEnumerator sessionEnum;
    mgr.GetSessionEnumerator(out sessionEnum);
    int count;
    sessionEnum.GetCount(out count);

    int affected = 0;
    Guid ctx = Guid.Empty;

    for (int i = 0; i < count; i++) {
      IAudioSessionControl2 ctl;
      sessionEnum.GetSession(i, out ctl);

      int pid;
      try { ctl.GetProcessId(out pid); } catch { continue; }

      string pname;
      try { pname = System.Diagnostics.Process.GetProcessById(pid).ProcessName; }
      catch { continue; }

      if (string.Equals(pname, excludeName, StringComparison.OrdinalIgnoreCase)) continue;

      var vol = ctl as ISimpleAudioVolume;
      if (vol == null) continue;
      vol.SetMasterVolume(level, ref ctx);
      affected++;
    }
    return affected;
  }
}
"@

$affected = [AudioDucker]::Run([float]$Level, $ExcludeProcessName)
Write-Output "ok:$affected"
