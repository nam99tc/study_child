//go:build !windows

package main

import (
	"log"
	"os"
	"os/exec"
	"path/filepath"
)

// Only for developing and testing on Linux or macOS. The shipped app is the Windows build.

type windowSearch struct {
	profiles []string
	pid      int
}

func (windowSearch) find() uintptr        { return 0 }
func (windowSearch) focus() bool          { return false }
func (windowSearch) close()               {}
func (windowSearch) browserRunning() bool { return false }

func appDataDir() string {
	dir, err := os.UserConfigDir()
	if err != nil {
		log.Fatal(err)
	}
	return filepath.Join(dir, "DoiCunTiengAnh")
}

func neutralDir() string           { return "/" }
func installedBrowsers() []browser { return nil }
func openDefault(url string) bool  { return exec.Command("xdg-open", url).Start() == nil }
func showMessage(text string)      { log.Print(text) }
func allowForeground()             {}
