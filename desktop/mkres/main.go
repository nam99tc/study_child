// Command mkres writes a Windows resource object (.syso) with the icon, version info and
// manifest, which "go build" links in by itself. It replaces windres, which is not installed.
//
//	go run ./mkres <icon.ico> <version> <out.syso>
package main

import (
	"bytes"
	"encoding/binary"
	"fmt"
	"log"
	"os"
	"unicode/utf16"
)

const (
	typeIcon      = 3
	typeGroupIcon = 14
	typeVersion   = 16
	typeManifest  = 24
	langNeutral   = 0x0409
	subdirectory  = 0x80000000
)

const manifest = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<assembly xmlns="urn:schemas-microsoft-com:asm.v1" manifestVersion="1.0">
<trustInfo xmlns="urn:schemas-microsoft-com:asm.v3"><security><requestedPrivileges><requestedExecutionLevel level="asInvoker" uiAccess="false"/></requestedPrivileges></security></trustInfo>
<compatibility xmlns="urn:schemas-microsoft-com:compatibility.v1"><application><supportedOS Id="{8e0f7a12-bfb3-4fe8-b9a5-48fd50a15a9a}"/></application></compatibility>
<application xmlns="urn:schemas-microsoft-com:asm.v3"><windowsSettings><dpiAware xmlns="http://schemas.microsoft.com/SMI/2005/WindowsSettings">true</dpiAware></windowsSettings></application>
<dependency><dependentAssembly><assemblyIdentity type="win32" name="Microsoft.Windows.Common-Controls" version="6.0.0.0" processorArchitecture="*" publicKeyToken="6595b64144ccf1df" language="*"/></dependentAssembly></dependency>
</assembly>`

type resource struct {
	kind, id uint32
	data     []byte
}

func main() {
	if len(os.Args) != 4 {
		log.Fatal("usage: mkres <icon.ico> <version> <out.syso>")
	}
	ico, err := os.ReadFile(os.Args[1])
	if err != nil {
		log.Fatal(err)
	}
	var v [4]uint16
	if _, err := fmt.Sscanf(os.Args[2], "%d.%d.%d", &v[0], &v[1], &v[2]); err != nil {
		log.Fatalf("version %q: %v", os.Args[2], err)
	}
	resources := append(icons(ico),
		resource{typeVersion, 1, versionInfo(v, os.Args[2])},
		resource{typeManifest, 1, []byte(manifest)})
	if err := os.WriteFile(os.Args[3], object(resources), 0o644); err != nil {
		log.Fatal(err)
	}
}

func put(b *bytes.Buffer, values ...any) {
	for _, v := range values {
		binary.Write(b, binary.LittleEndian, v)
	}
}

func icons(ico []byte) []resource {
	count := binary.LittleEndian.Uint16(ico[4:])
	var list []resource
	var group bytes.Buffer
	group.Write(ico[:6])
	for i := 0; i < int(count); i++ {
		entry := ico[6+16*i:]
		size, offset := binary.LittleEndian.Uint32(entry[8:]), binary.LittleEndian.Uint32(entry[12:])
		list = append(list, resource{typeIcon, uint32(i + 1), ico[offset : offset+size]})
		group.Write(entry[:12])
		put(&group, uint16(i+1))
	}
	return append(list, resource{typeGroupIcon, 1, group.Bytes()})
}

func pad4(b *bytes.Buffer) {
	for b.Len()%4 != 0 {
		b.WriteByte(0)
	}
}

func text(s string) []byte {
	var b bytes.Buffer
	put(&b, utf16.Encode([]rune(s+"\x00")))
	return b.Bytes()
}

// node builds one VS_VERSIONINFO block: length, value length, type, key, value, children.
func node(key string, isText bool, value []byte, children ...[]byte) []byte {
	var b bytes.Buffer
	valueLength, kind := len(value), 0
	if isText {
		valueLength, kind = len(value)/2, 1
	}
	put(&b, uint16(0), uint16(valueLength), uint16(kind))
	b.Write(text(key))
	pad4(&b)
	b.Write(value)
	for _, c := range children {
		pad4(&b)
		b.Write(c)
	}
	out := b.Bytes()
	binary.LittleEndian.PutUint16(out, uint16(len(out)))
	return out
}

func versionInfo(v [4]uint16, label string) []byte {
	var fixed bytes.Buffer
	high, low := uint32(v[0])<<16|uint32(v[1]), uint32(v[2])<<16|uint32(v[3])
	put(&fixed, uint32(0xFEEF04BD), uint32(0x10000), high, low, high, low,
		uint32(0x3f), uint32(0), uint32(0x40004), uint32(1), uint32(0), uint32(0), uint32(0))
	var strings [][]byte
	for _, pair := range [][2]string{
		{"FileDescription", "Đội Cún Tiếng Anh"},
		{"ProductName", "Đội Cún Tiếng Anh"},
		{"FileVersion", label},
		{"ProductVersion", label},
		{"InternalName", "DoiCunTiengAnh"},
		{"OriginalFilename", "DoiCunTiengAnh.exe"},
	} {
		strings = append(strings, node(pair[0], true, text(pair[1])))
	}
	var translation bytes.Buffer
	put(&translation, uint16(langNeutral), uint16(1200))
	return node("VS_VERSION_INFO", false, fixed.Bytes(),
		node("StringFileInfo", true, nil, node("040904B0", true, nil, strings...)),
		node("VarFileInfo", true, nil, node("Translation", false, translation.Bytes())))
}

// object lays out the three directory levels (type, id, language) and wraps them in COFF.
// resources must already be grouped by ascending type and id.
func object(resources []resource) []byte {
	var kinds []uint32
	byKind := map[uint32][]int{}
	for i, r := range resources {
		if len(byKind[r.kind]) == 0 {
			kinds = append(kinds, r.kind)
		}
		byKind[r.kind] = append(byKind[r.kind], i)
	}
	const dirSize, entrySize, dataEntrySize = 16, 8, 16
	idDirs := dirSize + entrySize*len(kinds)
	langDirs := idDirs + dirSize*len(kinds) + entrySize*len(resources)
	dataEntries := langDirs + (dirSize+entrySize)*len(resources)
	dataStart := dataEntries + dataEntrySize*len(resources)

	var section bytes.Buffer
	directory := func(entries int) {
		put(&section, uint32(0), uint32(0), uint16(0), uint16(0), uint16(0), uint16(entries))
	}
	directory(len(kinds))
	offset := idDirs
	for _, k := range kinds {
		put(&section, k, uint32(offset)|subdirectory)
		offset += dirSize + entrySize*len(byKind[k])
	}
	for _, k := range kinds {
		directory(len(byKind[k]))
		for _, i := range byKind[k] {
			put(&section, resources[i].id, uint32(langDirs+(dirSize+entrySize)*i)|subdirectory)
		}
	}
	for i := range resources {
		directory(1)
		put(&section, uint32(langNeutral), uint32(dataEntries+dataEntrySize*i))
	}
	offset = dataStart
	for _, r := range resources {
		put(&section, uint32(offset), uint32(len(r.data)), uint32(0), uint32(0))
		offset += (len(r.data) + 7) &^ 7
	}
	for _, r := range resources {
		section.Write(r.data)
		for section.Len()%8 != 0 {
			section.WriteByte(0)
		}
	}

	const headers = 20 + 40
	relocations := headers + section.Len()
	symbols := relocations + 10*len(resources)
	var out bytes.Buffer
	put(&out, uint16(0x8664), uint16(1), uint32(0), uint32(symbols), uint32(1), uint16(0), uint16(0))
	name := [8]byte{'.', 'r', 's', 'r', 'c'}
	put(&out, name, uint32(0), uint32(0), uint32(section.Len()), uint32(headers), uint32(relocations),
		uint32(0), uint16(len(resources)), uint16(0), uint32(0x40000040))
	out.Write(section.Bytes())
	for i := range resources {
		const addr32NB = 3
		put(&out, uint32(dataEntries+dataEntrySize*i), uint32(0), uint16(addr32NB))
	}
	put(&out, name, uint32(0), int16(1), uint16(0), uint8(3), uint8(0)) // section symbol
	put(&out, uint32(4))                                                // empty string table
	return out.Bytes()
}
