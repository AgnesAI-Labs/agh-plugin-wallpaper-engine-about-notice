# agh-plugin-wallpaper-engine-about-notice

「关于与更新公告」宿主侧 —— AGH 社区插件（随包技能）。

源包是宿主的一个子包，提供两条 HTTP 路由：`GET <BASE>/star-count`（仓库 star 数）与
`GET/HEAD <BASE>/about-qr/<文件名>`（两张联系方式二维码与更新公告配图的静态直出）。这两条腿的
产物都是只读数据 —— 一个数、一份白名单清单 —— 因此本包把它转换成一份随包技能
（`about-notice`）：出站只有 `api.github.com` 一处、10 分钟 TTL + 落盘兜底、失败回旧值并标
`stale: true`、白名单是唯一映射、目录包含性用 `relative()` 判断。完整步骤见 `SKILL.md`。

本包**不注册工具、不发起请求、不写文件**；静态图放在 `assets/about/` 下由宿主文件工具读取。

## 安装

```sh
agh plugins pack . ./agh-plugin-wallpaper-engine-about-notice-1.5.4.tgz
agh plugins add ./agh-plugin-wallpaper-engine-about-notice-1.5.4.tgz --yes
```

## 静态图放置

把二维码与公告配图放进 `assets/about/`，文件名必须与白名单**逐字相等**：
`qq-group.png`、`douyin-group.png`、`update-notice.jpg`。白名单之外的文件不会被读取，
也不会被报告为可用。

## 许可

MIT
