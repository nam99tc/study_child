package main

import (
	"bufio"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"testing/fstest"
	"time"
)

type fixture struct {
	*httptest.Server
	presence      *presence
	opened, quits chan bool
}

func start(t *testing.T) fixture {
	t.Helper()
	f := fixture{presence: newPresence(), opened: make(chan bool, 9), quits: make(chan bool, 9)}
	s := &server{build: "b1", info: status{App: appID, Stamp: 7}, presence: f.presence,
		open: func() { f.opened <- true }, quit: func() { f.quits <- true },
		site: fstest.MapFS{
			"index.html":         {Data: []byte("<html><head></head><body>app</body></html>")},
			"assets/index-A1.js": {Data: []byte("let a")},
			"assets/f-B2.woff2":  {Data: []byte("font")},
			"audio/en-cat.mp3":   {Data: []byte("0123456789")},
			"icon.svg":           {Data: []byte("<svg/>")},
			"data.json":          {Data: []byte("{}")},
		}}
	f.Server = httptest.NewServer(s)
	s.origin = f.URL
	t.Cleanup(f.Close)
	return f
}

func (f fixture) do(t *testing.T, method, path string, header map[string]string) (*http.Response, string) {
	t.Helper()
	req, _ := http.NewRequest(method, f.URL+path, nil)
	for k, v := range header {
		if k == "Host" {
			req.Host = v
		}
		req.Header.Set(k, v)
	}
	client := &http.Client{CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	res, err := client.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	body, _ := io.ReadAll(res.Body)
	return res, string(body)
}

func TestTypesAndCaching(t *testing.T) {
	f := start(t)
	for _, c := range []struct{ path, kind, cache string }{
		{"/", "text/html; charset=utf-8", "no-cache"},
		{"/assets/index-A1.js", "text/javascript; charset=utf-8", "public, max-age=31536000, immutable"},
		{"/assets/f-B2.woff2", "font/woff2", "public, max-age=31536000, immutable"},
		{"/audio/en-cat.mp3", "audio/mpeg", "no-cache"},
		{"/icon.svg", "image/svg+xml", "no-cache"},
		{"/data.json", "application/json; charset=utf-8", "no-cache"},
	} {
		res, _ := f.do(t, "GET", c.path, nil)
		if res.StatusCode != 200 || res.Header.Get("Content-Type") != c.kind || res.Header.Get("Cache-Control") != c.cache {
			t.Errorf("%s: %d %q %q", c.path, res.StatusCode, res.Header.Get("Content-Type"), res.Header.Get("Cache-Control"))
		}
	}
}

func TestFallbackAndMissingFiles(t *testing.T) {
	f := start(t)
	for _, path := range []string{"/", "/index.html", "/review", "/a/b", "/assets"} {
		res, body := f.do(t, "GET", path, nil)
		if res.StatusCode != 200 || !strings.Contains(body, `<script src="/__puppy/alive.js"></script></head>`) {
			t.Errorf("%s: %d %q", path, res.StatusCode, body)
		}
	}
	for _, path := range []string{"/audio/none.mp3", "/assets/old-hash.js", "/__puppy/none"} {
		if res, _ := f.do(t, "GET", path, nil); res.StatusCode != 404 {
			t.Errorf("%s: %d, want 404", path, res.StatusCode)
		}
	}
}

func TestRangeAndRevalidation(t *testing.T) {
	f := start(t)
	res, body := f.do(t, "GET", "/audio/en-cat.mp3", map[string]string{"Range": "bytes=2-4"})
	if res.StatusCode != 206 || body != "234" || res.Header.Get("Content-Range") != "bytes 2-4/10" {
		t.Errorf("range: %d %q %q", res.StatusCode, body, res.Header.Get("Content-Range"))
	}
	if res, _ := f.do(t, "GET", "/audio/en-cat.mp3", map[string]string{"Range": "bytes=99-"}); res.StatusCode != 416 {
		t.Errorf("bad range: %d", res.StatusCode)
	}
	tag := res.Header.Get("ETag")
	if res, _ := f.do(t, "GET", "/audio/en-cat.mp3", map[string]string{"If-None-Match": tag}); res.StatusCode != 304 {
		t.Errorf("same content: %d, want 304", res.StatusCode)
	}
	if res, _ := f.do(t, "GET", "/audio/en-cat.mp3", map[string]string{"If-None-Match": `"old"`}); res.StatusCode != 200 {
		t.Errorf("changed content: %d, want 200", res.StatusCode)
	}
}

func TestOtherWebsitesAreRefused(t *testing.T) {
	f := start(t)
	if res, _ := f.do(t, "GET", "/", map[string]string{"Host": "evil.example"}); res.StatusCode != 403 {
		t.Errorf("foreign host: %d", res.StatusCode)
	}
	if res, _ := f.do(t, "GET", "/review", map[string]string{"Host": "localhost:1"}); res.Header.Get("Location") != f.URL+"/review" {
		t.Errorf("localhost: %q", res.Header.Get("Location"))
	}
	for _, path := range []string{"/__puppy/quit", "/__puppy/open", "/__puppy/bye"} {
		if res, _ := f.do(t, "POST", path, map[string]string{"Origin": "https://evil.example"}); res.StatusCode != 403 {
			t.Errorf("%s: %d", path, res.StatusCode)
		}
	}
	if len(f.quits)+len(f.opened) != 0 {
		t.Error("a refused request still acted")
	}
}

func TestOpenAndQuit(t *testing.T) {
	f := start(t)
	guard := map[string]string{guardHeader: "1"}
	f.do(t, "POST", "/__puppy/open", guard)
	f.do(t, "POST", "/__puppy/quit", guard)
	for _, c := range []chan bool{f.opened, f.quits} {
		select {
		case <-c:
		case <-time.After(time.Second):
			t.Fatal("no action")
		}
	}
}

func listen(t *testing.T, f fixture, query string) (*bufio.Reader, func()) {
	t.Helper()
	res, err := http.Get(f.URL + "/__puppy/alive?" + query)
	if err != nil {
		t.Fatal(err)
	}
	r := bufio.NewReader(res.Body)
	waitEvent(t, r, "hello")
	return r, func() { res.Body.Close() }
}

func waitEvent(t *testing.T, r *bufio.Reader, name string) {
	t.Helper()
	got := make(chan bool, 1)
	go func() {
		for {
			line, err := r.ReadString('\n')
			if err != nil {
				return
			}
			if line == "event: "+name+"\n" {
				got <- true
				return
			}
		}
	}()
	select {
	case <-got:
	case <-time.After(2 * time.Second):
		t.Fatalf("no %s event", name)
	}
}

func TestSecondWindowTakesOver(t *testing.T) {
	f := start(t)
	first, closeFirst := listen(t, f, "page=1&profile=p")
	_, closeSecond := listen(t, f, "page=2&profile=p")
	waitEvent(t, first, "takeover")
	closeFirst()
	closeSecond()
	for i := 0; f.presence.connected() > 0; i++ {
		if i > 100 {
			t.Fatal("closed pages still counted")
		}
		time.Sleep(20 * time.Millisecond)
	}
}
