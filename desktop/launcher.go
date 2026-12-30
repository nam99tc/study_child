package main

import (
	"log"
	"os"
	"os/exec"
	"path/filepath"
	"sync"
	"time"
)

const (
	windowWait    = 20 * time.Second // impatient double-clicks while the browser is still starting
	reconnectWait = 6 * time.Second
)

type browser struct {
	name  string // also the profile folder name
	paths []string
}

type launcher struct {
	dataDir  string
	url      string
	presence *presence
	mu       sync.Mutex
	pidMu    sync.Mutex
	childPid int
}

func (l *launcher) profileDir(name string) string { return filepath.Join(l.dataDir, name) }

func (l *launcher) windows() windowSearch {
	l.pidMu.Lock()
	defer l.pidMu.Unlock()
	return windowSearch{profiles: []string{l.profileDir("edge"), l.profileDir("chrome")}, pid: l.childPid}
}

func (l *launcher) windowOpen() bool { return l.windows().find() != 0 }

// open shows the lesson window: an existing one when there is one, else a new one.
func (l *launcher) open() {
	l.mu.Lock()
	defer l.mu.Unlock()
	if l.presence.starting(time.Now()) && l.waitFor(windowWait, func() bool { return l.windowOpen() || l.presence.connected() > 0 }) {
		l.windows().focus()
		return
	}
	if l.windows().focus() {
		// A window without a live page shows a browser error page; then a new window is needed.
		if l.waitFor(reconnectWait, func() bool { return l.presence.connected() > 0 }) {
			return
		}
	}
	l.launch()
}

func (l *launcher) waitFor(limit time.Duration, ok func() bool) bool {
	for end := time.Now().Add(limit); time.Now().Before(end); time.Sleep(200 * time.Millisecond) {
		if ok() {
			return true
		}
	}
	return ok()
}

// pick orders the browsers, keeping the one that already holds the children's progress first.
func (l *launcher) pick(all []browser) []browser {
	for i, b := range all {
		if _, err := os.Stat(l.profileDir(b.name)); err == nil {
			return append([]browser{b}, append(append([]browser{}, all[:i]...), all[i+1:]...)...)
		}
	}
	return all
}

func browserArgs(url, profile string) []string {
	return []string{
		"--app=" + url,
		"--user-data-dir=" + profile,
		"--autoplay-policy=no-user-gesture-required",
		"--start-maximized",
		"--no-first-run",
		"--no-default-browser-check",
		"--disable-background-mode",
		"--disable-sync",
		"--hide-crash-restore-bubble",
		"--disable-features=Translate",
	}
}

func (l *launcher) launch() {
	l.presence.launched(time.Now())
	for _, b := range l.pick(installedBrowsers()) {
		for _, exe := range b.paths {
			if _, err := os.Stat(exe); err == nil && l.start(exe, l.profileDir(b.name)) {
				return
			}
		}
	}
	log.Print("no Edge or Chrome, using the default browser")
	if !openDefault(l.url) {
		showMessage("Không mở được trình duyệt trên máy này.\n\nHãy cài Microsoft Edge hoặc Google Chrome rồi mở lại Đội Cún Tiếng Anh.")
	}
}

// start reports false when the browser refused to run, for example because of a company policy.
func (l *launcher) start(exe, profile string) bool {
	cmd := exec.Command(exe, browserArgs(l.url, profile)...)
	cmd.Dir = neutralDir()
	if err := cmd.Start(); err != nil {
		log.Printf("cannot start %s: %v", exe, err)
		return false
	}
	log.Printf("started %s pid %d", exe, cmd.Process.Pid)
	l.pidMu.Lock()
	l.childPid = cmd.Process.Pid
	l.pidMu.Unlock()
	done := make(chan error, 1)
	go func() {
		err := cmd.Wait()
		l.pidMu.Lock()
		if l.childPid == cmd.Process.Pid {
			l.childPid = 0 // Windows may reuse the number
		}
		l.pidMu.Unlock()
		log.Printf("browser pid %d ended: %v", cmd.Process.Pid, err)
		done <- err
	}()
	select {
	case err := <-done:
		// Success this early means it handed over to a browser that was already running.
		return err == nil || l.windowOpen() || l.presence.connected() > 0
	case <-time.After(3 * time.Second):
		return true
	}
}
