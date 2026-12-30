package main

import (
	"sync"
	"time"
)

// Limits are counted in one-second ticks, not elapsed time, so the hours a laptop
// spends asleep never count as "nobody is here".
const (
	ticksAfterClose   = 10       // the window is known to be gone; long enough for a page reload
	ticksToFirstPage  = 180      // a slow PC running Edge for the first time
	ticksWhenUnsure   = 2 * 3600 // no page connected, but nothing said it was closed
	sleepJumpBetween  = 5 * time.Second
	takeoverQueueSize = 1
)

type page struct {
	id, profile string
	passive     bool
	takeover    chan struct{}
}

// presence decides whether a child may still be using the app.
type presence struct {
	mu         sync.Mutex
	pages      map[*page]bool
	everSeen   bool // a page or window has appeared since start
	sawWindow  bool // the browser window was found through the Windows API
	saidBye    bool // the last page to leave announced it (browser closed the tab properly)
	idleTicks  int
	lastTick   time.Time
	lastLaunch time.Time
}

func newPresence() *presence { return &presence{pages: map[*page]bool{}} }

func (p *presence) join(id, profile string, passive bool) *page {
	p.mu.Lock()
	defer p.mu.Unlock()
	pg := &page{id: id, profile: profile, passive: passive, takeover: make(chan struct{}, takeoverQueueSize)}
	if !passive {
		for other := range p.pages {
			if !other.passive && other.profile == profile && other.id != id {
				select {
				case other.takeover <- struct{}{}:
				default:
				}
			}
		}
	}
	p.pages[pg] = true
	p.everSeen, p.saidBye, p.idleTicks = true, false, 0
	return pg
}

func (p *presence) leave(pg *page) {
	p.mu.Lock()
	defer p.mu.Unlock()
	delete(p.pages, pg)
}

func (p *presence) bye() {
	p.mu.Lock()
	defer p.mu.Unlock()
	p.saidBye = true
}

func (p *presence) connected() int {
	p.mu.Lock()
	defer p.mu.Unlock()
	return len(p.pages)
}

// launched restarts the wait for a first page.
func (p *presence) launched(now time.Time) {
	p.mu.Lock()
	defer p.mu.Unlock()
	p.lastLaunch = now
	p.everSeen, p.sawWindow, p.saidBye, p.idleTicks = len(p.pages) > 0, false, false, 0
}

// starting is true while a browser was just launched and nothing has appeared yet.
func (p *presence) starting(now time.Time) bool {
	p.mu.Lock()
	defer p.mu.Unlock()
	return !p.everSeen && now.Sub(p.lastLaunch) < windowWait
}

// touch postpones the exit because somebody just double-clicked the app again.
func (p *presence) touch() {
	p.mu.Lock()
	defer p.mu.Unlock()
	p.idleTicks = 0
}

// tick runs about once a second and reports whether the app should exit.
func (p *presence) tick(now time.Time, windowOpen bool) bool {
	p.mu.Lock()
	defer p.mu.Unlock()
	now = now.Round(0) // wall clock: the monotonic clock may stand still during sleep
	slept := !p.lastTick.IsZero() && now.Sub(p.lastTick) > sleepJumpBetween
	p.lastTick = now
	if windowOpen {
		p.everSeen, p.sawWindow = true, true
	}
	if windowOpen || len(p.pages) > 0 || slept {
		p.idleTicks = 0
		return false
	}
	p.idleTicks++
	limit := ticksWhenUnsure
	switch {
	case p.sawWindow || p.saidBye:
		limit = ticksAfterClose
	case !p.everSeen:
		limit = ticksToFirstPage
	}
	return p.idleTicks >= limit
}
