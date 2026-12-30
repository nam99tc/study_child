package main

import (
	"bytes"
	"crypto/sha256"
	_ "embed"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io/fs"
	"net/http"
	"path"
	"strings"
	"sync"
	"time"
)

const (
	appID       = "doi-cun-tieng-anh"
	guardHeader = "X-Puppy-Desktop" // a custom header stops other websites from calling the control API
)

//go:embed shell/alive.js
var aliveJS string

//go:embed shell/moved.html
var movedHTML []byte

// The Windows registry can hold wrong MIME types (.js as text/plain), so never ask it.
var mimeTypes = map[string]string{
	".html":        "text/html; charset=utf-8",
	".js":          "text/javascript; charset=utf-8",
	".mjs":         "text/javascript; charset=utf-8",
	".css":         "text/css; charset=utf-8",
	".json":        "application/json; charset=utf-8",
	".svg":         "image/svg+xml",
	".png":         "image/png",
	".jpg":         "image/jpeg",
	".jpeg":        "image/jpeg",
	".webp":        "image/webp",
	".gif":         "image/gif",
	".ico":         "image/x-icon",
	".mp3":         "audio/mpeg",
	".m4a":         "audio/mp4",
	".ogg":         "audio/ogg",
	".wav":         "audio/wav",
	".mp4":         "video/mp4",
	".webm":        "video/webm",
	".woff2":       "font/woff2",
	".woff":        "font/woff",
	".ttf":         "font/ttf",
	".wasm":        "application/wasm",
	".txt":         "text/plain; charset=utf-8",
	".webmanifest": "application/manifest+json",
}

type status struct {
	App     string `json:"app"`
	User    string `json:"user"`
	Version string `json:"version"`
	Stamp   int64  `json:"stamp"`
	Pid     int    `json:"pid"`
	Pages   int    `json:"pages"`
}

type server struct {
	site     fs.FS
	origin   string
	build    string
	info     status
	presence *presence
	open     func()
	quit     func()
	etags    sync.Map
}

func (s *server) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	host := strings.TrimPrefix(s.origin, "http://")
	if r.Host != host {
		// "localhost" would be a different origin with its own, empty progress.
		if strings.HasPrefix(r.Host, "localhost:") {
			http.Redirect(w, r, s.origin+r.URL.RequestURI(), http.StatusFound)
			return
		}
		http.Error(w, "forbidden", http.StatusForbidden)
		return
	}
	w.Header().Set("X-Content-Type-Options", "nosniff")
	if strings.HasPrefix(r.URL.Path, "/__puppy/") {
		s.control(w, r)
		return
	}
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	s.page(w, r)
}

func (s *server) page(w http.ResponseWriter, r *http.Request) {
	name := strings.TrimPrefix(path.Clean("/"+r.URL.Path), "/")
	body, err := fs.ReadFile(s.site, name)
	if err != nil || name == "index.html" {
		if path.Ext(name) != "" && name != "index.html" {
			http.NotFound(w, r)
			return
		}
		s.index(w, r)
		return
	}
	if strings.HasPrefix(name, "assets/") {
		// Vite puts a content hash in these names.
		w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
	} else {
		w.Header().Set("Cache-Control", "no-cache")
	}
	tag, ok := s.etags.Load(name)
	if !ok {
		tag = etag(body)
		s.etags.Store(name, tag)
	}
	send(w, r, name, tag.(string), body)
}

func (s *server) index(w http.ResponseWriter, r *http.Request) {
	body, err := fs.ReadFile(s.site, "index.html")
	if err != nil {
		http.Error(w, "index.html missing", http.StatusInternalServerError)
		return
	}
	body = bytes.Replace(body, []byte("</head>"), []byte(`<script src="/__puppy/alive.js"></script></head>`), 1)
	w.Header().Set("Cache-Control", "no-cache")
	send(w, r, "index.html", etag(body), body)
}

func etag(body []byte) string {
	sum := sha256.Sum256(body)
	return `"` + hex.EncodeToString(sum[:12]) + `"`
}

// send leaves Range, If-Range and If-None-Match to the standard library.
func send(w http.ResponseWriter, r *http.Request, name, tag string, body []byte) {
	kind := mimeTypes[strings.ToLower(path.Ext(name))]
	if kind == "" {
		kind = "application/octet-stream"
	}
	w.Header().Set("Content-Type", kind)
	if tag != "" {
		w.Header().Set("ETag", tag)
	}
	http.ServeContent(w, r, name, time.Time{}, bytes.NewReader(body))
}

func (s *server) control(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	action := strings.TrimPrefix(r.URL.Path, "/__puppy/")
	switch action {
	case "alive.js":
		send(w, r, "alive.js", "", []byte(strings.Replace(aliveJS, "__BUILD__", s.build, 1)))
	case "moved":
		send(w, r, "moved.html", "", movedHTML)
	case "alive":
		s.alive(w, r)
	case "status":
		info := s.info
		info.Pages = s.presence.connected()
		w.Header().Set("Content-Type", mimeTypes[".json"])
		json.NewEncoder(w).Encode(info)
	case "bye":
		if r.Method != http.MethodPost || r.Header.Get("Origin") != s.origin {
			http.Error(w, "forbidden", http.StatusForbidden)
			return
		}
		s.presence.bye()
		w.WriteHeader(http.StatusNoContent)
	case "open", "quit":
		if r.Method != http.MethodPost || r.Header.Get(guardHeader) == "" {
			http.Error(w, "forbidden", http.StatusForbidden)
			return
		}
		if action == "open" {
			s.presence.touch()
			s.open()
			w.WriteHeader(http.StatusNoContent)
			return
		}
		w.WriteHeader(http.StatusNoContent)
		w.(http.Flusher).Flush()
		go s.quit()
	default:
		http.NotFound(w, r)
	}
}

func (s *server) alive(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	pg := s.presence.join(q.Get("page"), q.Get("profile"), q.Get("passive") != "")
	defer s.presence.leave(pg)
	w.Header().Set("Content-Type", "text/event-stream")
	fmt.Fprintf(w, "retry: 1000\nevent: hello\ndata: %s\n\n", s.build)
	w.(http.Flusher).Flush()
	for {
		select {
		case <-r.Context().Done():
			return
		case <-pg.takeover:
			fmt.Fprint(w, "event: takeover\ndata: 1\n\n")
			w.(http.Flusher).Flush()
		}
	}
}
