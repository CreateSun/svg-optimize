import { Metadata } from "next";
import { PageShell } from "../../components/PageShell";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "隐私政策",
  description:
    "你的 SVG 文件在浏览器里处理，不会上传。本页列出网站实际收集的信息：pvuv.ai 的匿名使用统计，以及 Google AdSense 的广告 Cookie。",
};

// 与 /privacy 保持一致，改一处同步改另一处。
const UPDATED = "2026 年 12 月 7 日";

const H2 = "text-2xl font-semibold tracking-tight text-gray-900";

export default function Privacy() {
  return (
    <PageShell title="隐私政策" lang="zh" lede={`最后更新：${UPDATED}`}>
      <div className="doc space-y-10">
        <section className="space-y-3">
          <h2 className={H2}>概要</h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>文件留在你的设备上。</strong>本站所有工具都在浏览器里用 JavaScript
              读取、优化和转换 SVG，文件内容不会发送到我们的服务器，也不会发给任何第三方。
            </li>
            <li>
              <strong>我们会统计访问和工具使用情况。</strong>统计服务 pvuv.ai
              记录浏览了哪些页面、用了哪些工具按钮，并使用一个随机访客 ID。它拿不到你的文件。
            </li>
            <li>
              <strong>网站有广告。</strong>Google AdSense 可能设置 Cookie 来展示和统计广告。
            </li>
            <li>我们不要求填写姓名或邮箱，也没有账号体系。</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className={H2}>文件如何处理</h2>
          <p>
            拖入、选择或粘贴 SVG 后，文件由浏览器读取，在你的电脑上完成处理。优化后的文件、ZIP、ICO、PDF 或 Data
            URI 都在同一个标签页里生成，再由你下载或复制。我们看不到文件本身、文件名或其中的内容。
          </p>
          <p>页面本身仍会从我们的服务器和下列服务加载脚本，所以使用网站会产生网络请求，但这些请求都不包含你的文件。</p>
        </section>

        <section className="space-y-3">
          <h2 className={H2}>使用统计（pvuv.ai）</h2>
          <p>我们用 pvuv.ai 了解有多少人访问、工具是否好用。它收集：</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>浏览的页面、来源页面、停留时间和滚动深度；</li>
            <li>
              工具操作事件，例如「添加文件」「优化完成」「修改设置」「复制」「下载」，附带数量和体积节省比例，但不包含文件名或文件内容；
            </li>
            <li>浏览器类型、屏幕尺寸、语言、时区等技术信息，以及脚本错误和页面加载耗时；</li>
            <li>保存在第一方 Cookie 和浏览器本地存储里的随机访客 ID，用来把重复访问算作同一位访客。</li>
          </ul>
          <p>
            和所有网络服务一样，pvuv.ai 在接收数据时会获得你的 IP 地址。我们只看汇总后的统计，用来决定接下来修什么、做什么，不会出售这些数据。
          </p>
        </section>

        <section className="space-y-3">
          <h2 className={H2}>广告（Google AdSense）</h2>
          <p>
            本站页面会加载 Google AdSense。Google 及其合作伙伴可能使用 Cookie
            等技术展示广告、控制同一广告的展示频率并统计效果，其中包括根据你访问本站和其他网站的情况投放的广告。你可以在{" "}
            <a href="https://adssettings.google.com" target="_blank" rel="noopener" className="link">
              adssettings.google.com
            </a>{" "}
            关闭个性化广告，并在{" "}
            <a
              href="https://policies.google.com/technologies/partner-sites"
              target="_blank"
              rel="noopener"
              className="link"
            >
              policies.google.com/technologies/partner-sites
            </a>{" "}
            查看 Google 如何使用这些数据。
          </p>
        </section>

        <section className="space-y-3">
          <h2 className={H2}>Cookie 与本地存储</h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>pvuv.ai</strong>：访客 ID Cookie，以及本地存储里的同一个 ID，见上文。
            </li>
            <li>
              <strong>Google AdSense</strong>：Google 设置的广告 Cookie。
            </li>
            <li>
              <strong>SVG 编辑器</strong>：在浏览器本地存储里保留最近导入的几个文件，方便再次打开，不会离开你的设备。
            </li>
          </ul>
          <p>你可以随时在浏览器设置里删除本站的 Cookie 和站点数据，或者直接屏蔽它们，工具照常可用。</p>
        </section>

        <section className="space-y-3">
          <h2 className={H2}>托管</h2>
          <p>本站由 Cloudflare 提供托管。和所有托管服务一样，Cloudflare 会处理 IP 地址等请求信息，用于返回页面和防御滥用。</p>
        </section>

        <section className="space-y-3">
          <h2 className={H2}>政策变更</h2>
          <p>新增或移除会处理访客数据的服务时，我们会更新本页和顶部的日期。</p>
        </section>

        <section className="space-y-3">
          <h2 className={H2}>联系我们</h2>
          <p>
            对本政策有疑问，请发邮件至{" "}
            <a href="mailto:svgoptimizeoffice@gmail.com" className="link">
              svgoptimizeoffice@gmail.com
            </a>
            。
          </p>
        </section>
      </div>
    </PageShell>
  );
}
