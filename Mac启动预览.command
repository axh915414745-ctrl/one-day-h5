#!/bin/zsh
cd -- "$(dirname -- "$0")" || exit 1
if command -v python3 >/dev/null 2>&1; then
  python3 "启动预览.py"
else
  echo "需要安装 Python 3，或使用代码编辑器的 Live Server 打开这个文件夹。"
  read "?按回车键关闭窗口。"
fi
