@echo off
chcp 65001 >nul
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 goto try_python
py -3 "启动预览.py"
goto end
:try_python
where python >nul 2>nul
if errorlevel 1 goto missing
python "启动预览.py"
goto end
:missing
echo 需要安装 Python 3，或使用代码编辑器的 Live Server 打开这个文件夹。
:end
pause
