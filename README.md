# YUGANG 3D Diorama 🌧️🏮 — Taiwan 7-ELEVEN Rainy Harbor Miniature World

An interactive, single-file 3D miniature diorama built with **Three.js**: a Taiwanese harbor town at dusk/night with a 7-ELEVEN convenience store, tiled-roof townhouses with real shop interiors, a retro tram on a coastal railway, fishing boats, a breakwater with a lighthouse and tetrapods, and a **flyable camera drone** with photo & video capture.

**▶ Live demo (GitHub Pages):** https://caron99.github.io/yugang-3d-diorama/

> Just open the link in Chrome / Edge (desktop or mobile). First load takes a few seconds while the 3D scene builds — a loading screen is shown.

---

## English

### Features
- **Single-file offline app** — `index.html` embeds Three.js and all textures (procedurally generated), no CDN or network needed.
- **Day / Dusk / Night** × **Rain / Clear** environments, with wet reflective ground in rain.
- **Harbor map**
  - 7-ELEVEN store with official logo, bright interior, automatic sliding doors.
  - 9 townhouses with hollow shop interiors behind real glass: diner, grocery, ice works, fishing gear, chamber of commerce (lounge + counter), bookstore, fishermen's association, seafood house, marine supply.
  - Retro green/cream tram on a ballasted coastal railway with station, catenary poles, overhead wires, crossing signals and timetable.
  - Three detailed fishing boats bobbing on animated waves, buoys, mooring ropes.
  - Breakwater with pavement markings, bollards, life rings, caution signs, equipment cabinet, path lights, tire fenders, a red/white lighthouse with rotating beam, a wooden dock and tetrapods.
  - Vending machines with real 3D bottles/cans, price rails, coin panel and pickup flap.
- **Drone mode** — pilot a quadcopter anywhere and orbit/zoom the camera freely; zoom into the drone for a first-person aerial view.
- **Photo & Video** — capture the current view as PNG, or record a video (MP4 / WebM) of the current view.
- **Keyboard + touch** — full controls on desktop, virtual joystick and up/down buttons on phones/tablets.
- Default start: **Day + Clear**.

### Controls (Desktop)
| Key / Input | Action |
| --- | --- |
| `W A S D` / Arrow keys | Move camera (or drone) forward/back/strafe |
| `Q` / `E` | Move down / up |
| `Shift` | Move faster |
| Mouse drag (left) | Rotate view |
| Mouse drag (right) | Pan |
| Mouse wheel | Zoom |
| Double-click | Reset camera |
| `V` or drone icon (bottom-left) | Toggle drone mode |
| `C` | Toggle free / follow camera |
| `G` | Switch map (Harbor / Street) |
| `1` `2` `3` | Day / Dusk / Night |
| `T` | Toggle rain / clear |
| `R` | Reset kickable props |
| `F` | Toggle umbrella (character hidden by default) |

Bottom-left toolbar: **Drone**, **Photo** (saves PNG), **Record** (click to start, click again to stop and save MP4/WebM).

### Controls (Mobile / Touch)
- **Virtual joystick** (bottom-left): drag to move the camera or drone.
- **▲ / ▼** buttons next to the joystick: ascend / descend.
- **One-finger drag** on the scene: rotate view. **Two-finger drag/pinch**: pan / zoom.
- The toolbar and environment panel are touch-sized; the joystick only appears on touch devices.

### Saving photos & videos
- Best experienced in **Chrome / Edge** opened from the GitHub Pages link: captured photos/videos are automatically downloaded to your Downloads folder, and a preview dialog lets you **Save as…**.
- If you open the page inside an embedded preview pane that blocks downloads, use the **Copy image** / **New tab** buttons or open the live link directly in a browser tab.
- Files are named `雨港空拍_YYYYMMDD_HHMMSS.png / .mp4`.

### Project structure
```
index.html              built single-file app (this is what GitHub Pages serves)
template.html           HTML/CSS shell (UI, loading screen, photo/video dialog, mobile controls)
src/parts/*.js          source modules (environment, store, townhouses, railway, harbor, drone, touch, main)
build_single.py         concatenates src/parts -> esbuild bundle -> injects into template -> index.html
backup/                 archived good builds (not needed at runtime)
```

### Rebuild from source
```bash
# Requires Node.js with esbuild + three installed in the build temp folder (see build_single.py)
python build_single.py
```

### Tech
- [Three.js](https://threejs.org/) r160 (bundled inline, MIT License)
- Custom toon shading, canvas-generated textures, ShaderMaterial ocean, EffectComposer bloom, MediaRecorder + Canvas captureStream for recording.

---

## 中文（繁體）

### 專案簡介
用 **Three.js** 製作的單檔互動式 3D 微縮世界：台灣雨港小鎮，有 7-ELEVEN 門市、有實際店內擺設的街屋、復古電車與鐵道、漁船、防波堤與燈塔、消波塊、以及可自由駕駛的**空拍機**，還能拍照與錄影。

**▶ 線上觀看（GitHub Pages）：** https://caron99.github.io/yugang-3d-diorama/

> 用 Chrome／Edge 直接開啟連結即可（電腦或手機皆可）。第一次開啟需要幾秒鐘建置 3D 場景，畫面會先顯示「載入中」。

### 功能
- **單檔離線**：`index.html` 已內嵌 Three.js 與所有程式產生的貼圖，不需網路或 CDN。
- **白天／黃昏／夜晚** × **有雨／無雨**，雨天地面會有反光與漣漪。
- **雨港地圖**
  - 7-ELEVEN 門市：官方彩色 Logo、明亮店內、自動門。
  - 9 間街屋：透明玻璃門窗與真實店內（海產食堂、柑仔店、製冰所、漁具行、商會、書店、漁會、海鮮樓、船具行）。
  - 復古電車：道床碎石、枕木、鋼軌、車站、電車線電桿、集電弓、頭燈光束與班次。
  - 三艘細節漁船（永豐丸、白鳥丸、金順丸）：隨海浪起伏、浮標、纜繩。
  - 防波堤：鋪面標線、繫纜樁、救生圈、警示牌、設備箱、步道燈、輪胎碰墊、紅白燈塔與旋轉光束、小碼頭、消波塊。
  - 自動販賣機：透明展示窗、實際 3D 飲料瓶罐、價目標籤、投幣面板與取物口。
- **空拍機模式**：可駕駛四軸空拍機任意移動、拖曳調整任何視角；滾輪拉近可進入空拍機第一人稱視角。
- **拍照與錄影**：拍照存 PNG；錄影點一下開始、再點一下結束並存成 MP4（或 WebM）。
- **電腦鍵盤 + 手機觸控**：手機／平板會出現虛擬搖桿與升降按鈕。
- 預設：**白天＋無雨**。

### 操作方式（電腦）
| 按鍵／操作 | 功能 |
| --- | --- |
| `W A S D`／方向鍵 | 移動鏡頭（或空拍機）前後左右 |
| `Q`／`E` | 下降／上升 |
| `Shift` | 加速移動 |
| 滑鼠左鍵拖曳 | 旋轉視角 |
| 滑鼠右鍵拖曳 | 平移 |
| 滾輪 | 縮放 |
| 雙擊 | 重設鏡頭 |
| `V` 或左下角空拍機圖示 | 切換空拍機模式 |
| `C` | 切換自由／跟隨鏡頭 |
| `G` | 切換場景（雨港門市／街道門市） |
| `1` `2` `3` | 白天／黃昏／夜晚 |
| `T` | 切換有雨／無雨 |
| `R` | 重置可踢動道具 |
| `F` | 收傘／撐傘（角色目前隱藏） |

左下角工具列：**空拍機**、**拍照**（存 PNG）、**錄影**（按一下開始、再按一下停止並儲存）。

### 操作方式（手機／平板觸控）
- 左下角**虛擬搖桿**：按住拖動即可移動鏡頭或空拍機。
- 搖桿右側 **▲／▼**：上升／下降。
- 在畫面上**單指拖曳**：旋轉視角；**雙指拖曳／捏合**：平移／縮放。
- 工具列與右上角面板已針對觸控放大；搖桿只會在觸控裝置顯示。

### 照片與影片儲存
- 建議用 **Chrome／Edge** 開啟線上連結：拍照／錄影完成後會自動下載到「下載」資料夾，並跳出預覽視窗可按「另存…」選擇資料夾。
- 若在會阻擋下載的內嵌預覽視窗中，請改用「複製圖片」／「新分頁開啟」，或直接用瀏覽器開啟線上連結。
- 檔名格式：`雨港空拍_YYYYMMDD_HHMMSS.png／.mp4`。

### 專案結構
```
index.html              建置完成的單檔成品（GitHub Pages 直接顯示這個）
template.html           HTML／CSS 外殼（介面、載入畫面、預覽視窗、手機觸控）
src/parts/*.js          原始模組（環境、門市、街屋、鐵道、雨港、空拍機、觸控、主迴圈）
build_single.py         串接 src/parts → esbuild 打包 → 嵌入 template → 產生 index.html
backup/                 歷次備份（執行時不需要）
```

### 重新建置
```bash
# 需要 Node.js 與 esbuild、three（路徑設定見 build_single.py）
python build_single.py
```

### 技術
- [Three.js](https://threejs.org/) r160（內嵌於 index.html，MIT License）
- 自訂 Toon 著色、Canvas 程式貼圖、ShaderMaterial 海面、EffectComposer Bloom、MediaRecorder 錄影。

### 授權
本專案程式碼與場景可自由參考與學習使用；Three.js 依其 MIT 授權條款使用。
