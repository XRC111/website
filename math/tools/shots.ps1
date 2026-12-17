<#
  tools/shots.ps1 —— 用 Edge 无头模式为每一章截图（不打开任何窗口）
  用法：
    pwsh -File tools/shots.ps1                 # 截取全部章节
    pwsh -File tools/shots.ps1 -Only x1        # 只截取 id 含 "x1" 的章节
    pwsh -File tools/shots.ps1 -T 0.92         # 指定动画定格进度（默认 0.92）
#>
param(
  [string]$Only = "",
  [string]$T = "0.92",
  [int]$Height = 2000
)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edge)) { $edge = "C:\Program Files\Microsoft\Edge\Application\msedge.exe" }
if (-not (Test-Path $edge)) { throw "未找到 Edge" }

$shots = Join-Path $root "shots"
New-Item -ItemType Directory -Force -Path $shots | Out-Null

# 从 index.html 读取章节清单
$list = & node -e @"
const fs=require('fs'),vm=require('vm');
const win={MATH_DATA_PARTS:[]};
fs.readdirSync('content').filter(f=>/^data-.*\.js$/.test(f)).forEach(f=>{
  const ctx={window:win,console}; ctx.globalThis=ctx; vm.createContext(ctx);
  try{vm.runInContext(fs.readFileSync('content/'+f,'utf8'),ctx,{filename:f});}catch(e){}
});
const out=[];
win.MATH_DATA_PARTS.forEach(p=>p.books.forEach(b=>b.chapters.forEach(c=>{
  if((c.blocks||[]).length) out.push(b.id+'|'+c.id+'|'+(c.blocks.length));
})));
console.log(out.join('\n'));
"@
if (-not $list) { throw "未能读取章节清单" }

$url = "file:///" + ($root -replace '\\','/') + "/index.html?t0=$T#/c/"
foreach ($line in $list) {
  $parts = $line.Split('|')
  $book = $parts[0]; $ch = $parts[1]; $n = $parts[2]
  if ($Only -and $ch -notlike "*$Only*") { continue }
  $out = Join-Path $shots ("ch-" + $ch + ".png")
  & $edge --headless=new --disable-gpu --hide-scrollbars --virtual-time-budget=7000 `
    --window-size=1440,$Height --user-data-dir="$env:TEMP\edgeshot" --screenshot="$out" ($url + $ch) 2>$null | Out-Null
  $size = (Get-Item $out -ErrorAction SilentlyContinue).Length
  Write-Host ("  {0,-10} {1,3} 块  {2,8} bytes  {3}" -f $ch, $n, $size, (Split-Path $out -Leaf))
}
Write-Host "截图完成，输出目录：$shots"
