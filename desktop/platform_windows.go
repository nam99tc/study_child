package main

import (
	"os"
	"path/filepath"
	"syscall"
	"unsafe"
)

var (
	user32                   = syscall.NewLazyDLL("user32.dll")
	findWindowEx             = user32.NewProc("FindWindowExW")
	getWindowThreadProcessID = user32.NewProc("GetWindowThreadProcessId")
	getWindowTextLength      = user32.NewProc("GetWindowTextLengthW")
	isWindowVisible          = user32.NewProc("IsWindowVisible")
	isIconic                 = user32.NewProc("IsIconic")
	showWindow               = user32.NewProc("ShowWindow")
	setForegroundWindow      = user32.NewProc("SetForegroundWindow")
	allowSetForegroundWindow = user32.NewProc("AllowSetForegroundWindow")
	postMessage              = user32.NewProc("PostMessageW")
	messageBox               = user32.NewProc("MessageBoxW")
	shellExecute             = syscall.NewLazyDLL("shell32.dll").NewProc("ShellExecuteW")
)

const (
	hwndMessage = ^uintptr(2) // HWND_MESSAGE, -3
	anyProcess  = ^uintptr(0) // ASFW_ANY
	swRestore   = 9
	swNormal    = 1
	wmClose     = 0x0010
	maxWindows  = 1000
)

// windowSearch finds the lesson window. Edge and Chrome keep one hidden "Chrome_MessageWindow"
// per profile, titled with the profile folder; it names the real browser process even after
// the process we started handed over to another one and ended.
type windowSearch struct {
	profiles []string
	pid      int
}

func processOf(window uintptr) uint32 {
	var pid uint32
	getWindowThreadProcessID.Call(window, uintptr(unsafe.Pointer(&pid)))
	return pid
}

func (s windowSearch) browserPids() map[uint32]bool {
	pids := map[uint32]bool{}
	class, _ := syscall.UTF16PtrFromString("Chrome_MessageWindow")
	for _, dir := range s.profiles {
		title, _ := syscall.UTF16PtrFromString(dir)
		w, _, _ := findWindowEx.Call(hwndMessage, 0, uintptr(unsafe.Pointer(class)), uintptr(unsafe.Pointer(title)))
		if w != 0 {
			pids[processOf(w)] = true
		}
	}
	return pids
}

func (s windowSearch) browserRunning() bool { return len(s.browserPids()) > 0 }

func (s windowSearch) all() []uintptr {
	pids := s.browserPids()
	if s.pid != 0 {
		pids[uint32(s.pid)] = true
	}
	if len(pids) == 0 {
		return nil
	}
	var found []uintptr
	class, _ := syscall.UTF16PtrFromString("Chrome_WidgetWin_1")
	var w uintptr
	for i := 0; i < maxWindows; i++ {
		w, _, _ = findWindowEx.Call(0, w, uintptr(unsafe.Pointer(class)), 0)
		if w == 0 {
			break
		}
		visible, _, _ := isWindowVisible.Call(w)
		length, _, _ := getWindowTextLength.Call(w)
		if visible != 0 && length != 0 && pids[processOf(w)] {
			found = append(found, w)
		}
	}
	return found
}

func (s windowSearch) find() uintptr {
	if all := s.all(); len(all) > 0 {
		return all[0]
	}
	return 0
}

func (s windowSearch) focus() bool {
	w := s.find()
	if w == 0 {
		return false
	}
	if minimised, _, _ := isIconic.Call(w); minimised != 0 {
		showWindow.Call(w, swRestore)
	}
	setForegroundWindow.Call(w)
	return true
}

func (s windowSearch) close() {
	for _, w := range s.all() {
		postMessage.Call(w, wmClose, 0, 0)
	}
}

func allowForeground() { allowSetForegroundWindow.Call(anyProcess) }

func showMessage(text string) {
	const warning, topmost, setForeground = 0x30, 0x40000, 0x10000
	t, _ := syscall.UTF16PtrFromString(text)
	title, _ := syscall.UTF16PtrFromString("Đội Cún Tiếng Anh")
	messageBox.Call(0, uintptr(unsafe.Pointer(t)), uintptr(unsafe.Pointer(title)), warning|topmost|setForeground)
}

func openDefault(url string) bool {
	verb, _ := syscall.UTF16PtrFromString("open")
	u, _ := syscall.UTF16PtrFromString(url)
	r, _, _ := shellExecute.Call(0, uintptr(unsafe.Pointer(verb)), uintptr(unsafe.Pointer(u)), 0, 0, swNormal)
	return r > 32
}

func appDataDir() string {
	base := os.Getenv("LOCALAPPDATA")
	if base == "" {
		base = filepath.Join(os.Getenv("USERPROFILE"), "AppData", "Local")
	}
	return filepath.Join(base, "DoiCunTiengAnh")
}

func neutralDir() string {
	if dir := os.Getenv("SystemRoot"); dir != "" {
		return dir
	}
	return `C:\`
}

func installedBrowsers() []browser {
	find := func(exe, folder string) []string {
		var paths []string
		for _, root := range []syscall.Handle{syscall.HKEY_CURRENT_USER, syscall.HKEY_LOCAL_MACHINE} {
			if p := registryString(root, `Software\Microsoft\Windows\CurrentVersion\App Paths\`+exe); p != "" {
				paths = append(paths, p)
			}
		}
		for _, env := range []string{"ProgramFiles(x86)", "ProgramFiles", "ProgramW6432", "LOCALAPPDATA"} {
			if base := os.Getenv(env); base != "" {
				paths = append(paths, filepath.Join(base, folder, exe))
			}
		}
		return paths
	}
	return []browser{
		{"edge", find("msedge.exe", `Microsoft\Edge\Application`)},
		{"chrome", find("chrome.exe", `Google\Chrome\Application`)},
	}
}

func registryString(root syscall.Handle, key string) string {
	k, _ := syscall.UTF16PtrFromString(key)
	var h syscall.Handle
	if syscall.RegOpenKeyEx(root, k, 0, syscall.KEY_READ, &h) != nil {
		return ""
	}
	defer syscall.RegCloseKey(h)
	var buf [1024]uint16
	var kind uint32
	size := uint32(len(buf) * 2)
	if syscall.RegQueryValueEx(h, nil, nil, &kind, (*byte)(unsafe.Pointer(&buf[0])), &size) != nil || kind != syscall.REG_SZ {
		return ""
	}
	return syscall.UTF16ToString(buf[:])
}
