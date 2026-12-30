# Hermes UI

**Hermes** carries messages between you and your AI agents.

A small, plain HTML/CSS/JS interface: create agents (name, icon, colour, AI and model), chat with one privately,
or make a room with several. Each agent shows how much of its token limit is used.
No build step, no dependencies. **No AI is included** — you connect your own.

## Use it
1. Download (green **Code** button → **Download ZIP**) and unzip.
2. Open `index.html` in a browser.
3. In **Settings**, enter the address of your own AI server (it holds your key), or edit `connect.js`.

Edit `models.js` to change the AI and model lists. Token use comes from your server's `tokens` field;
without it, the app estimates about 4 characters per token (shown with ≈).
Agents and chats are saved in your browser only.

> Never put an API key in a file you publish. Keep it in your own server or local tool.

## ภาษาไทย
หน้าจอสำหรับสร้าง agent คุยแบบส่วนตัวหรือสร้างห้องรวมหลายตัว และดูว่าใช้ token ไปกี่เปอร์เซ็นต์
โหลด ZIP แตกไฟล์ เปิด `index.html` แล้วใส่ที่อยู่เซิร์ฟเวอร์ AI ของคุณในหน้า Settings (หรือแก้ `connect.js`)
ยังไม่มี AI ติดมาด้วย และอย่าใส่ API key ในไฟล์ที่จะเผยแพร่

## License
MIT
