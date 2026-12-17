// AGH community plugin: 「关于与更新公告」宿主侧。
//
// 源包是宿主的一个子包：两条 HTTP 路由 —— `GET <BASE>/star-count`（仓库 star 数）与
// `GET/HEAD <BASE>/about-qr/<文件名>`（两张联系方式二维码 + 更新公告配图的静态直出）。
// 这两条腿的产物都是**只读数据**：一个数、一份白名单清单，没有状态、没有写面、没有
// 需要宿主额外能力的执行面。因此本包把它们转换成一个随包技能：SKILL.md 把两条路由的
// 契约（出站只有 api.github.com 一处、10 分钟 TTL + 落盘兜底、失败回旧值并标 stale、
// 白名单是唯一映射、目录包含性用 relative() 判断）逐条写成可执行的步骤，agent 用现成的
// shell / HTTP 工具照做即可，不需要任何宿主新能力。
//
// 本包**不注册工具、不发起请求、不写文件**：路由的语义留在技能正文里，静态图留在
// assets/about/ 下由宿主文件工具读取。

import { readFileSync } from 'node:fs';

const SKILL_PATH = new URL('./SKILL.md', import.meta.url);

/** 宿主入口：只注册一份说明「关于」页签数据面的技能。 */
export const main = {
  inject: ['skills'],
  apply(ctx) {
    if (ctx.skills === undefined || typeof ctx.skills.register !== 'function') return;
    ctx.skills.register({
      name: 'about-notice',
      description: '「关于与更新公告」宿主侧：仓库 star 数（只读、10 分钟缓存兜底）与联系方式/公告配图白名单。',
      body: readFileSync(SKILL_PATH, 'utf8'),
    });
  },
};
