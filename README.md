# 中国建筑运行碳排放看板（示例）

> 创建日期：2026-08-12
> 项目类型：工程数据可视化 demo（作品集第一件作品）
> 一句话：用"结构真实、数值演示"的示例数据，做一个可筛选、可交互、能讲出结论的碳排放看板，展示"土木 + 编程"的能力。

## 这是什么

单页数据看板（纯前端 HTML + ECharts，无需后端），包含：

- 筛选器：年份、省份、展示条数（Top 15 / 全部 31 省）
- 柱状图：各省建筑运行碳排放对比，点击柱子即可选中省份
- 环形图：终端用途构成（供暖/制冷/照明/炊事热水/家电及其他）
- 折线图：全国总量趋势 + 选中省份趋势对比
- 散点图：建筑面积 vs 碳排放，按区域着色，悬停显示单位面积强度
- 结论区：随筛选自动计算的 4 条分析结论（这是面试加分项）

## 快速开始

- 方式一：直接双击 `index.html` 打开（需联网加载 ECharts CDN）
- 方式二：本地服务器

```powershell
cd D:\output\Codex\2026-08-12-工程数据可视化看板
python -m http.server 8000
```

然后浏览器访问 http://localhost:8000

## 目录结构

```text
2026-08-12-工程数据可视化看板/
├── index.html          # 看板页面
├── style.css           # 样式
├── data.js             # 示例数据集（当前生效）
├── real_data.js        # 真实数据入口（占位，生成后自动生效）
├── app.js              # 图表与交互逻辑
├── scripts/
│   └── csv_to_js.py    # CSV → real_data.js 转换脚本
└── README.md
```

## 数据说明（重要）

当前 `data.js` 是**示例数据**：结构参考《中国建筑能耗与碳排放研究报告》与地方政府公共数据开放平台，数值为演示用途，**不代表真实统计结果**。面试或正式作品请务必替换为真实数据。

### 换成真实数据（3 步）

1. 下载真实 CSV（见下方数据源清单），按脚本要求的列名整理
2. 运行转换脚本：

```powershell
python scripts/csv_to_js.py 你的数据.csv > real_data.js
```

3. 刷新页面。`data.js` 检测到 `real_data.js` 定义了 `window.REAL_SERIES` 后会自动优先使用真实数据，示例数据停用。

CSV 要求的列（`carbon` 单位：万吨 CO₂；`area` 单位：亿 m²；share 为百分比，五项合计 100）：

```text
province,region,year,carbon,area,heating_share,cooling_share,lighting_share,cooking_water_share,appliance_share
```

## 真实数据源清单

| 数据类型 | 来源 | 地址 |
| --- | --- | --- |
| 建筑能耗与碳排放（省级/全国） | 中国建筑能耗与碳排放数据库（中国建筑节能协会） | https://www.cbeed.cn |
| 建筑能耗与碳排放报告 | 《中国建筑能耗与碳排放研究报告》（协会公众号可查阅） | https://www.cabee.org |
| 招投标控制价 / 开标明细（CSV） | 山东公共数据开放平台 | https://data.sd.gov.cn |
| 工程建设重大项目（CSV） | 成都公共数据开放平台 | https://www.chengdu.gov.cn |
| 工程造价信息（CSV） | 辽宁公共数据开放平台 | https://data.ln.gov.cn |
| 城市级建筑运行碳排放 2015–2020 | Nature Scientific Data（开放获取） | https://www.nature.com/articles/s41597-024-02971-4 |
| 项目成本 / 工期（英文，练手） | Kaggle | https://www.kaggle.com/datasets/programmer3/construction-project-resource-dataset |

> 提示：政府开放平台部分文件需要注册或通过 API 获取全量，直接下载前 1,000 条即可满足演示。

## 面试怎么讲（2 分钟脚本）

1. **数据从哪来**：我用政府公共数据开放平台 / 学术公开数据集，来源可追溯，不编造数字。
2. **怎么处理**：清洗空值和异常值，统一字段和单位，按省份/年份/区域聚合。
3. **发现了什么**：排放头部集中（Top 3 占三成左右）；北方供暖占比高、南方制冷 + 家电占比高，双碳措施应分区域施策；单位面积强度与经济水平并不完全正相关。
4. **技术栈**：HTML/CSS/JS + ECharts，纯静态可部署，双击即用，GitHub Pages 免费上线。

## 后续可扩展

- Python + Streamlit 版本（更"数字化"的交互看板）
- 接入 Revit / BIM 构件级数据，做"数字孪生"雏形
- 定时抓取开放平台数据并自动更新（自动化脚本）
- 增加造价-工期分析页，形成多页作品集
