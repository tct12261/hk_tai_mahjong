# 港式台牌計番

撳牌入手牌，即刻計番。唔計莊、連莊同錢。番數可以喺「番表」自己改，改動只會記喺你部機。

開嚟用：https://tct12261.github.io/hk_tai_mahjong/

iPhone 可以用 Safari 開，撳「分享」，再揀「加至主畫面」。

## 改版

原始檔喺 `source/`。改完喺嗰個資料夾行 `python3 build.py`，就會整返新嘅 `index.html`。計番測試：`node test.js`。

## 鳴謝

- 番數參考物華港式台牌番表 2026ver，有五項改咗：雙響 10 番（番表原本 5）、三響 20（原本 10）、天糊 120（原本 100）、地糊 100（原本 80）、人糊 80（原本 60）。
- 麻雀牌圖案：[samoheen/mahjong-tiles](https://github.com/samoheen/mahjong-tiles) 香港款，公有領域（CC0）。
- 標題字型：[LXGW WenKai TC](https://github.com/lxgw/LxgwWenKaiTC)，SIL Open Font License 1.1。
