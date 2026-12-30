package main

import (
	"os"
	"path/filepath"
	"testing"
	"time"
)

// run ticks once a second until exit and returns the number of ticks, or max+1.
func run(p *presence, now *time.Time, window bool, max int) int {
	for i := 1; i <= max; i++ {
		*now = now.Add(time.Second)
		if p.tick(*now, window) {
			return i
		}
	}
	return max + 1
}

func TestExitTiming(t *testing.T) {
	cases := []struct {
		name  string
		setup func(*presence, *time.Time)
		want  int
	}{
		{"nothing ever appeared", func(p *presence, now *time.Time) {}, ticksToFirstPage},
		{"window closed", func(p *presence, now *time.Time) { run(p, now, true, 30) }, ticksAfterClose},
		{"page said goodbye", func(p *presence, now *time.Time) {
			pg := p.join("1", "p", false)
			p.bye()
			p.leave(pg)
		}, ticksAfterClose},
		{"page vanished without goodbye", func(p *presence, now *time.Time) { p.leave(p.join("1", "p", false)) }, ticksWhenUnsure},
	}
	for _, c := range cases {
		p, now := newPresence(), time.Unix(1e9, 0)
		p.launched(now)
		c.setup(p, &now)
		if got := run(p, &now, false, ticksWhenUnsure+5); got != c.want {
			t.Errorf("%s: exit after %d ticks, want %d", c.name, got, c.want)
		}
	}
}

func TestStaysWhileInUse(t *testing.T) {
	p, now := newPresence(), time.Unix(1e9, 0)
	if got := run(p, &now, true, 20000); got != 20001 {
		t.Errorf("exit with an open window after %d", got)
	}
	p.join("1", "p", false)
	if got := run(p, &now, false, 20000); got != 20001 {
		t.Errorf("exit with a connected page after %d", got)
	}
}

func TestSleepAndReloadDoNotCount(t *testing.T) {
	p, now := newPresence(), time.Unix(1e9, 0)
	run(p, &now, true, 5)
	run(p, &now, false, ticksAfterClose-1)
	now = now.Add(9 * time.Hour)
	if p.tick(now, false) {
		t.Fatal("exit right after resume")
	}
	if got := run(p, &now, false, 50); got != ticksAfterClose {
		t.Errorf("after resume: %d", got)
	}
	run(p, &now, true, 1)
	run(p, &now, false, ticksAfterClose-1)
	p.join("2", "p", false)
	if got := run(p, &now, false, 50); got != 51 {
		t.Errorf("reload: exit after %d", got)
	}
}

func TestTakeoverRules(t *testing.T) {
	p := newPresence()
	first := p.join("1", "p", false)
	p.join("1", "p", false)     // the same page reconnecting
	p.join("2", "other", false) // another Windows account
	p.join("3", "p", true)      // the "open elsewhere" page
	if len(first.takeover) != 0 {
		t.Error("taken over without reason")
	}
	p.join("4", "p", false)
	if len(first.takeover) != 1 {
		t.Error("two live windows on one profile")
	}
}

func TestBrowserWithProgressComesFirst(t *testing.T) {
	l := &launcher{dataDir: t.TempDir()}
	all := []browser{{name: "edge"}, {name: "chrome"}}
	if got := l.pick(all); got[0].name != "edge" {
		t.Errorf("fresh PC: %v", got)
	}
	os.Mkdir(filepath.Join(l.dataDir, "chrome"), 0o700)
	if got := l.pick(all); got[0].name != "chrome" || len(got) != 2 || all[0].name != "edge" {
		t.Errorf("progress in chrome: %v", got)
	}
}
