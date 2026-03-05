#!/bin/bash
# ------------------------------------------------------------------
# OpenClaw 技能自动更新脚本 (OpenCloudOS 9 适配版)
# ------------------------------------------------------------------

# 1. 进入项目根目录 (假设脚本在根目录下)
cd "$(dirname "$0")"

# 2. 从 GitHub 拉取最新代码
echo ">>> 正在从 GitHub 拉取代码..."
git pull origin main

# 3. 检查并安装新增依赖
if [ -f "requirements.txt" ]; then
    echo ">>> 检查依赖库更新..."
    pip3 install -r requirements.txt
fi

# 4. (可选) 重启 OpenClaw 服务
# 如果你已经将 OpenClaw 配置为 systemd 服务，请取消下行注释
# sudo systemctl restart openclaw

echo ">>> 更新完成！请确认 OpenClaw 已生效。"
