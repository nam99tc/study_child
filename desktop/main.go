// Command puppydesktop serves the embedded lessons on this PC only and shows them in an app window.
package main

import (
	"crypto/sha256"
	"embed"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io/fs"
	"log"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"time"
)

// The children's progress belongs to this exact address in the browser. Never change it.
const address = "127.0.0.1:38617"

//go:embed all:site
var embedded embed.FS

// Set by build.sh. stamp orders builds: a newer one replaces an older one that is running.
var (
	version = "dev"
	build   = "dev"
	stamp   = "0"
)

type probeResult int

const (
	portFree probeResult = iota
	portOurs
	portForeign
)

func main() {
	dataDir := appDataDir()
	os.MkdirAll(dataDir, 0o700)
	os.Chdir(neutralDir()) // do not keep a USB stick or the install folder busy
	stampNumber, _ := strconv.ParseInt(stamp, 10, 64)
	app := &app{
		dataDir: dataDir,
		self:    status{App: appID, User: userID(dataDir), Version: version, Stamp: stampNumber, Pid: os.Getpid()},
		client:  &http.Client{Timeout: 3 * time.Second},
	}
	if len(os.Args) > 1 && os.Args[1] == "--quit" {
		app.quitRunning()
		return
	}
	app.run()
}

type app struct {
	dataDir string
	self    status
	client  *http.Client
}

func userID(dataDir string) string {
	sum := sha256.Sum256([]byte(dataDir))
	return hex.EncodeToString(sum[:8])
}

func (a *app) launcher(p *presence) *launcher {
	return &launcher{dataDir: a.dataDir, url: "http://" + address + "/", presence: p}
}

func (a *app) run() {
	foreign, blocked := 0, 0
	for foreign < 3 && blocked < 10 {
		listener, err := net.Listen("tcp4", address)
		if err == nil {
			a.serve(listener)
			return
		}
		running, result := a.probe()
		switch result {
		case portForeign:
			foreign++
		case portFree:
			// Either the previous copy is just leaving, or Windows reserves the port.
			blocked++
			time.Sleep(300 * time.Millisecond)
		case portOurs:
			if running.User == a.self.User && running.Stamp < a.self.Stamp {
				a.post("quit")
				a.waitPortFree()
				blocked++
				continue
			}
			if a.showExisting(running) {
				return
			}
		}
	}
	if foreign > 0 {
		showMessage(fmt.Sprintf("Một chương trình khác trên máy đang chiếm cổng %s nên bài học chưa mở được.\n\nBa mẹ hãy khởi động lại máy rồi mở lại Đội Cún Tiếng Anh. Tiến độ học của bé vẫn còn nguyên.", address))
		return
	}
	showMessage(fmt.Sprintf("Windows chưa cho mở địa chỉ %s nên bài học chưa chạy được.\n\nBa mẹ hãy khởi động lại máy rồi mở lại Đội Cún Tiếng Anh. Tiến độ học của bé vẫn còn nguyên.", address))
}

func (a *app) showExisting(running status) bool {
	l := a.launcher(newPresence())
	if running.User != a.self.User {
		// Another Windows account runs the server; this account still uses its own browser profile.
		if !l.windows().focus() {
			l.launch()
		}
		return true
	}
	allowForeground()
	l.windows().focus()
	if !a.post("open") {
		return false
	}
	l.windows().focus()
	return true
}

func (a *app) serve(listener net.Listener) {
	if f, err := os.Create(filepath.Join(a.dataDir, "log.txt")); err == nil {
		log.SetOutput(f)
	}
	log.Printf("version %s build %s on %s", version, build, address)
	site, err := fs.Sub(embedded, "site")
	if err != nil {
		log.Fatal(err)
	}
	p := newPresence()
	l := a.launcher(p)
	stop := make(chan string, 2)
	handler := &server{site: site, origin: "http://" + address, build: build, info: a.self, presence: p,
		open: l.open, quit: func() { stop <- "asked to quit" }}
	srv := &http.Server{Handler: handler, ReadHeaderTimeout: 10 * time.Second}
	go func() {
		err := srv.Serve(listener)
		if err != http.ErrServerClosed {
			stop <- fmt.Sprint("server stopped: ", err)
		}
	}()
	go l.open()
	go func() {
		for range time.Tick(time.Second) {
			if p.tick(time.Now(), l.windowOpen()) {
				stop <- "window closed"
				return
			}
		}
	}()
	log.Print("exit: ", <-stop)
	srv.Close()
}

func (a *app) quitRunning() {
	running, result := a.probe()
	mine := result == portOurs && running.User == a.self.User
	w := a.launcher(newPresence()).windows()
	w.close()
	for i := 0; i < 50 && w.browserRunning(); i++ {
		time.Sleep(200 * time.Millisecond)
	}
	if mine {
		a.post("quit")
		a.waitPortFree()
	}
}

func (a *app) probe() (status, probeResult) {
	conn, err := net.DialTimeout("tcp4", address, 2*time.Second)
	if err != nil {
		return status{}, portFree
	}
	conn.Close()
	res, err := a.client.Get("http://" + address + "/__puppy/status")
	if err != nil {
		return status{}, portForeign
	}
	defer res.Body.Close()
	var s status
	if json.NewDecoder(http.MaxBytesReader(nil, res.Body, 4096)).Decode(&s) != nil || s.App != appID {
		return status{}, portForeign
	}
	return s, portOurs
}

func (a *app) post(action string) bool {
	req, _ := http.NewRequest(http.MethodPost, "http://"+address+"/__puppy/"+action, nil)
	req.Header.Set(guardHeader, "1")
	client := &http.Client{Timeout: 45 * time.Second} // "open" waits for the browser window
	res, err := client.Do(req)
	if err != nil {
		return false
	}
	res.Body.Close()
	return res.StatusCode == http.StatusNoContent
}

func (a *app) waitPortFree() {
	for i := 0; i < 50; i++ {
		conn, err := net.DialTimeout("tcp4", address, time.Second)
		if err != nil {
			return
		}
		conn.Close()
		time.Sleep(100 * time.Millisecond)
	}
}
