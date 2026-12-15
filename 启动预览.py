#!/usr/bin/env python3
"""只在本机启动整合版H5预览，不发布或上传文件。"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
import threading
import webbrowser

ROOT = Path(__file__).resolve().parent

def main():
    required = ["index.html", "local-font.css", "part2/index.html", "part2/epilogue.js", "part2/fonts/ZCOOLKuaiLe-Regular.ttf", "assets/answer-happy.webp", "assets/answer-uncomfortable.webp", "help-card-size.css", "assets/audio/page.mp3"]
    missing = [name for name in required if not (ROOT / name).is_file()]
    if missing:
        print("缺少文件，请重新完整解压：\n" + "\n".join(missing))
        return 1
    if "--check" in sys.argv:
        print("交接包关键文件检查通过。")
        return 0
    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    try:
        server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    except OSError as exc:
        print("本地预览未能启动：", exc)
        return 1
    url = "http://127.0.0.1:{}/".format(server.server_address[1])
    print("不是一个人的世界 · 最终版预览\n" + url + "\n浏览器未自动打开时，请复制上面的地址。\n结束预览请按 Ctrl+C。", flush=True)
    threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
