# 英打驅怪屋

英打練習打怪網頁遊戲。怪物沿著走廊走近，打出牠頭上的英文字就能趕走。

- 字母依英文常見度加入：E T A O I N → S → H → R → D → L → C → U → M → W → F → G → Y → P → B → V → K → J X Q Z → 全部字母常用單字 → 長單字，共 20 關。
- 每關先單獨練新字母，再打只用已學字母組成的常用單字，最後有一隻要打 3 個字的大怪物。
- 字庫：Google 一萬常用字（no-swears 版）和 ENABLE 字典取交集，再去掉不適合的字。重新產生：`python3 tools/gen_words.py g10k.txt enable1.txt words.js`
- 進度、星星、最佳 WPM 存在瀏覽器 localStorage。
