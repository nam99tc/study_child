; Built by build.sh, which passes EXE, OUT and VERSION.
Unicode true
!include MUI2.nsh
!include LogicLib.nsh
!include WinVer.nsh
!include x64.nsh

!define APP "Đội Cún Tiếng Anh"
!define ID "DoiCunTiengAnh"
!define UNINSTALL_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\${ID}"
!define PROGRESS_DIR "$LOCALAPPDATA\${ID}"

Name "${APP}"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\${ID}"
RequestExecutionLevel user
ManifestDPIAware true
SetCompressor /SOLID lzma
BrandingText "${APP} ${VERSION}"

VIProductVersion "${VERSION}.0"
VIAddVersionKey /LANG=1066 "ProductName" "${APP}"
VIAddVersionKey /LANG=1066 "FileDescription" "Cài đặt ${APP}"
VIAddVersionKey /LANG=1066 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=1066 "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=1066 "LegalCopyright" ""

!define MUI_ICON "icon/icon.ico"
!define MUI_UNICON "icon/icon.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "icon/wizard.bmp"

!define MUI_WELCOMEPAGE_TITLE "Chào mừng đến với ${APP}"
!define MUI_WELCOMEPAGE_TEXT "Chương trình giúp bé học tiếng Anh qua trò chơi, không cần Internet.$\r$\n$\r$\nNếu máy đang mở bản cũ, bản cũ sẽ được đóng lại. Tiến độ học của bé vẫn được giữ nguyên.$\r$\n$\r$\nBấm Cài đặt để bắt đầu."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TITLE "Đã cài xong"
!define MUI_FINISHPAGE_TEXT "Từ lần sau, chỉ cần bấm đúp vào hình chú cún $\"${APP}$\" trên màn hình."
!define MUI_FINISHPAGE_RUN "$INSTDIR\${ID}.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Mở ${APP} ngay"
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Vietnamese"

Function .onInit
  ${IfNot} ${AtLeastWin10}
  ${OrIfNot} ${RunningX64}
    MessageBox MB_OK|MB_ICONSTOP "${APP} cần Windows 10 hoặc Windows 11 bản 64-bit." /SD IDOK
    Abort
  ${EndIf}
FunctionEnd

Section
  SetShellVarContext current
  SetOutPath "$INSTDIR"
  File "/oname=${ID}.new.exe" "${EXE}"

  DetailPrint "Đang đóng bản cũ (nếu có)..."
  ExecWait '"$INSTDIR\${ID}.new.exe" --quit'
  ${Do}
    StrCpy $1 0
    ${DoWhile} $1 < 20
      ClearErrors
      Delete "$INSTDIR\${ID}.exe"
      ${IfNot} ${FileExists} "$INSTDIR\${ID}.exe"
        ${ExitDo}
      ${EndIf}
      Sleep 500
      IntOp $1 $1 + 1
    ${Loop}
    ${IfNot} ${FileExists} "$INSTDIR\${ID}.exe"
      ${ExitDo}
    ${EndIf}
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Bản cũ của ${APP} vẫn đang mở. Hãy đóng cửa sổ đó rồi bấm Thử lại (Retry)." /SD IDCANCEL IDRETRY +4
    Delete "$INSTDIR\${ID}.new.exe"
    SetErrorLevel 2
    Abort "Chưa cài được vì bản cũ vẫn đang mở."
  ${Loop}
  ClearErrors
  Rename "$INSTDIR\${ID}.new.exe" "$INSTDIR\${ID}.exe"
  ${If} ${Errors}
    SetErrorLevel 2
    Abort "Không ghi được tập tin vào $INSTDIR."
  ${EndIf}

  WriteUninstaller "$INSTDIR\uninstall.exe"
  CreateShortcut "$DESKTOP\${APP}.lnk" "$INSTDIR\${ID}.exe"
  CreateShortcut "$SMPROGRAMS\${APP}.lnk" "$INSTDIR\${ID}.exe"

  WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayName" "${APP}"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "Publisher" "${APP}"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayIcon" "$INSTDIR\${ID}.exe"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "UninstallString" '"$INSTDIR\uninstall.exe"'
  WriteRegStr HKCU "${UNINSTALL_KEY}" "QuietUninstallString" '"$INSTDIR\uninstall.exe" /S'
  WriteRegDWORD HKCU "${UNINSTALL_KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINSTALL_KEY}" "NoRepair" 1
  SectionGetSize 0 $0
  WriteRegDWORD HKCU "${UNINSTALL_KEY}" "EstimatedSize" $0
SectionEnd

Section Uninstall
  SetShellVarContext current
  SetOutPath "$TEMP"
  ExecWait '"$INSTDIR\${ID}.exe" --quit'
  Sleep 500
  Delete "$INSTDIR\${ID}.exe"
  Delete "$INSTDIR\${ID}.new.exe"
  Delete "$INSTDIR\uninstall.exe"
  RMDir "$INSTDIR"
  Delete "$DESKTOP\${APP}.lnk"
  Delete "$SMPROGRAMS\${APP}.lnk"
  DeleteRegKey HKCU "${UNINSTALL_KEY}"

  MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "Xóa luôn tiến độ học của các bé trên máy này?$\r$\n$\r$\nChọn Không (No) để giữ lại: lần sau cài lại, các bé học tiếp từ chỗ cũ." /SD IDNO IDNO keep
  RMDir /r "${PROGRESS_DIR}"
  keep:
SectionEnd
