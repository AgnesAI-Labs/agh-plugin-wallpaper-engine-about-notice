# about-notice（关于与更新公告）

「关于」页签宿主侧的只读数据面，两件事：**仓库 star 数** 与 **随包静态图白名单**。

源包把这两件事挂在两条 HTTP 路由上（`GET <BASE>/star-count`、`GET/HEAD <BASE>/about-qr/<文件名>`）。
AGH 社区插件不需要为此新增宿主能力：下面的步骤用现成的 shell / HTTP 工具照做即可，语义与源包逐条一致。

## 一、仓库 star 数

出站**只有一处**：`GET https://api.github.com/repos/<owner>/<repo>`，只读，带 UA，不带任何凭据。

```
curl -sS --max-time 6 \
  -H 'User-Agent: agh-plugin-wallpaper-engine-about-notice' \
  -H 'Accept: application/vnd.github+json' \
  https://api.github.com/repos/elysia395/dsh-wallpaper-engine
```

取 `stargazers_count`：不是 `>= 0` 的有限数就当失败（宁可显示"取不到"，也不要显示一个假的数）。

不变量（每条都有理由）：

- **只读**：永不发写请求、永不带凭据。点星必须有用户凭据（`PUT /user/starred/...`），
  插件不存任何 token —— 请引导用户在仓库页面完成点星。
- **不放大请求**：未认证的 GitHub 限流是 **60 次/小时/IP 且整机共享**。成功结果在
  **10 分钟**内直接复用，不再出站；并发调用合并成一次出站。
- **失败要重试、成功才计 TTL**：失败不写时间戳，下次一问就再试；只有成功进入冷却。
- **超时必须收**：出站 6 秒超时，别让挂住的连接占住调用方。
- **落盘必须原子**：缓存写同目录 `.tmp` 再 `rename`（半截 JSON 会让离线兜底永久失效）。
- **绝不把失败当错误甩给用户**：网络失败 / 非 2xx / 限流都回可读结果；有旧值时回旧值并标
  `stale: true` —— 显示"上一次取到的数"比显示断网图标有用。完全没有旧值时才报 `ok: false`。

缓存位置：`$AGH_HOME/agh-plugin-wallpaper-engine-about-notice/star-count.json`，形状
`{ "count": <整数>, "at": <毫秒时间戳> }`。

仓库地址只有一个真源：随包 `package.json` 的 `repository.url`。解析不出时功能关闭
（回 `ok: false, error: "no-repo"`），其余照常。

## 二、联系方式与公告配图白名单

| 文件名 | 用途 |
| --- | --- |
| `qq-group.png` | QQ 群二维码 |
| `douyin-group.png` | 抖音群二维码 |
| `update-notice.jpg` | 更新公告配图 |

**白名单是唯一把名字映射到磁盘的地方**：先 `decodeURIComponent` 取名字，再**查表**换路径；
未进表的名字连 `join()` 都不会被调用，于是 `..`、绝对路径、NUL、编码穿越在结构上不可能落到
本包 `assets/about/` 之外。

目录包含性判据必须**分隔符无关**：用 `path.relative(dir, abs)` 判断，不要用
`abs.startsWith(dir + '/')` —— 后者在 Windows 上必然判 null（`resolve()` 产出反斜杠路径，
前缀拼的是正斜杠），本机全绿而 CI 红。

只看 `GET` / `HEAD`；其余方法 405。错误响应不带缓存（Electron 缓存过 404 之后即使文件到位
也会一直显示旧的错误页）；正常响应带 ETag(`size-mtime`) + `no-cache` 并支持 304 —— 这些都是
"会换"的图：群号换了就得换码，公告配图随版本换。

## 三、自检

```sh
# 白名单命中与穿越都必须只来自这张表
ls -l assets/about/
```

`assets/about/` 里没有的白名单条目就是 `present: false`；不要为了"看起来完整"造占位图。
