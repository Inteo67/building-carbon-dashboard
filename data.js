/* ============================================================
 * data.js —— 示例数据集
 *
 * 说明：本文件为“示例数据”，结构参考《中国建筑能耗与碳排放研究报告》
 * 与地方政府公共数据开放平台；数值为演示用途，不代表真实统计结果。
 *
 * 换成真实数据：下载真实 CSV → 运行
 *   python scripts/csv_to_js.py 数据.csv > real_data.js
 * 刷新页面即可（详见 README.md）。
 * ============================================================ */

const YEARS = [2015, 2016, 2017, 2018, 2019, 2020];

/* 字段说明
 * name       省份
 * region     区域（华东/华南/华北/华中/东北/西北/西南）
 * carbon2020 2020 年建筑运行碳排放（万吨 CO₂）
 * area2020   2020 年建筑面积（亿 m²）
 * growth     年均增速（用于按年份反推往年）
 * shares     终端用途构成（%，供暖/制冷/照明/炊事热水/家电及其他，合计 100）
 */
const RAW = [
  { name: "广东", region: "华南", carbon2020: 17200, area2020: 68, growth: 0.050, shares: { heating: 10, cooling: 36, lighting: 11, cookingWater: 15, appliance: 28 } },
  { name: "广西", region: "华南", carbon2020: 5200, area2020: 19, growth: 0.055, shares: { heating: 10, cooling: 36, lighting: 11, cookingWater: 15, appliance: 28 } },
  { name: "海南", region: "华南", carbon2020: 1500, area2020: 5, growth: 0.060, shares: { heating: 10, cooling: 36, lighting: 11, cookingWater: 15, appliance: 28 } },
  { name: "上海", region: "华东", carbon2020: 7200, area2020: 18, growth: 0.025, shares: { heating: 28, cooling: 24, lighting: 10, cookingWater: 14, appliance: 24 } },
  { name: "江苏", region: "华东", carbon2020: 16600, area2020: 62, growth: 0.050, shares: { heating: 28, cooling: 24, lighting: 10, cookingWater: 14, appliance: 24 } },
  { name: "浙江", region: "华东", carbon2020: 11200, area2020: 44, growth: 0.050, shares: { heating: 28, cooling: 24, lighting: 10, cookingWater: 14, appliance: 24 } },
  { name: "安徽", region: "华东", carbon2020: 8600, area2020: 32, growth: 0.045, shares: { heating: 28, cooling: 24, lighting: 10, cookingWater: 14, appliance: 24 } },
  { name: "福建", region: "华东", carbon2020: 7600, area2020: 28, growth: 0.050, shares: { heating: 28, cooling: 24, lighting: 10, cookingWater: 14, appliance: 24 } },
  { name: "江西", region: "华东", carbon2020: 5000, area2020: 18, growth: 0.045, shares: { heating: 28, cooling: 24, lighting: 10, cookingWater: 14, appliance: 24 } },
  { name: "山东", region: "华东", carbon2020: 15600, area2020: 58, growth: 0.045, shares: { heating: 28, cooling: 24, lighting: 10, cookingWater: 14, appliance: 24 } },
  { name: "北京", region: "华北", carbon2020: 6800, area2020: 16, growth: 0.025, shares: { heating: 48, cooling: 10, lighting: 10, cookingWater: 13, appliance: 19 } },
  { name: "天津", region: "华北", carbon2020: 4600, area2020: 12, growth: 0.030, shares: { heating: 48, cooling: 10, lighting: 10, cookingWater: 13, appliance: 19 } },
  { name: "河北", region: "华北", carbon2020: 10200, area2020: 40, growth: 0.045, shares: { heating: 48, cooling: 10, lighting: 10, cookingWater: 13, appliance: 19 } },
  { name: "山西", region: "华北", carbon2020: 5900, area2020: 21, growth: 0.040, shares: { heating: 48, cooling: 10, lighting: 10, cookingWater: 13, appliance: 19 } },
  { name: "内蒙古", region: "华北", carbon2020: 4500, area2020: 15, growth: 0.040, shares: { heating: 48, cooling: 10, lighting: 10, cookingWater: 13, appliance: 19 } },
  { name: "河南", region: "华中", carbon2020: 13200, area2020: 50, growth: 0.045, shares: { heating: 32, cooling: 22, lighting: 10, cookingWater: 13, appliance: 23 } },
  { name: "湖北", region: "华中", carbon2020: 9200, area2020: 34, growth: 0.045, shares: { heating: 32, cooling: 22, lighting: 10, cookingWater: 13, appliance: 23 } },
  { name: "湖南", region: "华中", carbon2020: 8800, area2020: 33, growth: 0.045, shares: { heating: 32, cooling: 22, lighting: 10, cookingWater: 13, appliance: 23 } },
  { name: "辽宁", region: "东北", carbon2020: 6600, area2020: 26, growth: 0.015, shares: { heating: 50, cooling: 8, lighting: 10, cookingWater: 14, appliance: 18 } },
  { name: "吉林", region: "东北", carbon2020: 3800, area2020: 12, growth: 0.015, shares: { heating: 50, cooling: 8, lighting: 10, cookingWater: 14, appliance: 18 } },
  { name: "黑龙江", region: "东北", carbon2020: 4300, area2020: 16, growth: 0.015, shares: { heating: 50, cooling: 8, lighting: 10, cookingWater: 14, appliance: 18 } },
  { name: "陕西", region: "西北", carbon2020: 6100, area2020: 22, growth: 0.060, shares: { heating: 46, cooling: 10, lighting: 10, cookingWater: 14, appliance: 20 } },
  { name: "甘肃", region: "西北", carbon2020: 3400, area2020: 11, growth: 0.060, shares: { heating: 46, cooling: 10, lighting: 10, cookingWater: 14, appliance: 20 } },
  { name: "青海", region: "西北", carbon2020: 1300, area2020: 4, growth: 0.060, shares: { heating: 46, cooling: 10, lighting: 10, cookingWater: 14, appliance: 20 } },
  { name: "宁夏", region: "西北", carbon2020: 1800, area2020: 5, growth: 0.060, shares: { heating: 46, cooling: 10, lighting: 10, cookingWater: 14, appliance: 20 } },
  { name: "新疆", region: "西北", carbon2020: 4000, area2020: 13, growth: 0.060, shares: { heating: 46, cooling: 10, lighting: 10, cookingWater: 14, appliance: 20 } },
  { name: "四川", region: "西南", carbon2020: 9600, area2020: 38, growth: 0.055, shares: { heating: 20, cooling: 26, lighting: 11, cookingWater: 16, appliance: 27 } },
  { name: "重庆", region: "西南", carbon2020: 5800, area2020: 20, growth: 0.055, shares: { heating: 20, cooling: 26, lighting: 11, cookingWater: 16, appliance: 27 } },
  { name: "贵州", region: "西南", carbon2020: 4800, area2020: 17, growth: 0.055, shares: { heating: 20, cooling: 26, lighting: 11, cookingWater: 16, appliance: 27 } },
  { name: "云南", region: "西南", carbon2020: 5400, area2020: 20, growth: 0.055, shares: { heating: 20, cooling: 26, lighting: 11, cookingWater: 16, appliance: 27 } },
  { name: "西藏", region: "西南", carbon2020: 400, area2020: 2, growth: 0.055, shares: { heating: 20, cooling: 26, lighting: 11, cookingWater: 16, appliance: 27 } }
];

/* 把示例基础数据展开成 31 省 × 6 年的明细行 */
function buildSeries(raw) {
  const list = [];
  raw.forEach(p => {
    YEARS.forEach(year => {
      const t = 2020 - year;
      const factor = Math.pow(1 + p.growth, t);
      list.push({
        province: p.name,
        region: p.region,
        year: year,
        carbon: p.carbon2020 / factor,
        area: p.area2020 / factor,
        shares: p.shares
      });
    });
  });
  return list;
}

/* 有真实数据（real_data.js）时优先使用真实数据 */
const SERIES = window.REAL_SERIES || buildSeries(RAW);
