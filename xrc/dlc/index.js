/* 扩展清单：路径相对 dlc/ 目录，按顺序注入加载；每个文件执行时调用 XRC.DLC.register(def)。
   新增自己的扩展：把 js 放进 dlc/ 下，然后在下面登记即可（改完刷新页面）。 */
window.XRC_DLC_FILES = [
  'tidefall/01-art.js',
  'tidefall/02-bestiary.js',
  'tidefall/03-atlas.js'
];
