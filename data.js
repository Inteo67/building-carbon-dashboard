/* ============================================================
 * data.js —— 示例回退数据（仅当 real_data.js 未生成时使用）
 *
 * 正式数据由 real_data.js 提供（住建部《城市建设统计年鉴》真实数据，
 * 由 scripts/build_real_data.py 生成）。本文件数值为演示用途，
 * 结构完全对齐真实数据字段：
 *   gas_volume 天然气供气量(万m³) / gas_pop 用气人口(万人)
 *   gas_hh/lpg_hh/coal_hh 三类燃气用气户数(户)
 *   heating_area 集中供热面积(万m²) / urban_area 建成区面积(km²)
 *   city_pop 城区人口(万人)
 * ============================================================ */

const SAMPLE_YEARS = [2017, 2018, 2019, 2020];

/* 2020 年基准值（示例）：gas_volume 万m³ / gas_pop 万人 / hh 万户 / heating 万m² / urban km² */
const SAMPLE_BASE = [
  { name: "北京", region: "华北", gas_volume: 1850000, gas_pop: 1750, gas_hh: 920, lpg_hh: 60, coal_hh: 0, heating: 68500, urban: 1469 },
  { name: "天津", region: "华北", gas_volume: 600000, gas_pop: 880, gas_hh: 380, lpg_hh: 25, coal_hh: 0, heating: 51500, urban: 1113 },
  { name: "河北", region: "华北", gas_volume: 640000, gas_pop: 2150, gas_hh: 830, lpg_hh: 95, coal_hh: 30, heating: 64200, urban: 2287 },
  { name: "山西", region: "华北", gas_volume: 280000, gas_pop: 1110, gas_hh: 470, lpg_hh: 25, coal_hh: 9, heating: 74900, urban: 1267 },
  { name: "内蒙古", region: "华北", gas_volume: 207000, gas_pop: 620, gas_hh: 230, lpg_hh: 40, coal_hh: 4, heating: 37200, urban: 1123 },
  { name: "辽宁", region: "东北", gas_volume: 340000, gas_pop: 1380, gas_hh: 560, lpg_hh: 120, coal_hh: 25, heating: 101500, urban: 2416 },
  { name: "吉林", region: "东北", gas_volume: 214000, gas_pop: 700, gas_hh: 270, lpg_hh: 55, coal_hh: 8, heating: 38200, urban: 1116 },
  { name: "黑龙江", region: "东北", gas_volume: 153000, gas_pop: 700, gas_hh: 260, lpg_hh: 80, coal_hh: 6, heating: 48900, urban: 1276 },
  { name: "上海", region: "华东", gas_volume: 899000, gas_pop: 1850, gas_hh: 800, lpg_hh: 20, coal_hh: 0, heating: 0, urban: 1244 },
  { name: "江苏", region: "华东", gas_volume: 1438000, gas_pop: 3700, gas_hh: 1450, lpg_hh: 220, coal_hh: 0, heating: 0, urban: 4740 },
  { name: "浙江", region: "华东", gas_volume: 776000, gas_pop: 2300, gas_hh: 950, lpg_hh: 210, coal_hh: 0, heating: 0, urban: 3016 },
  { name: "安徽", region: "华东", gas_volume: 414000, gas_pop: 1350, gas_hh: 560, lpg_hh: 150, coal_hh: 12, heating: 0, urban: 2307 },
  { name: "福建", region: "华东", gas_volume: 259000, gas_pop: 900, gas_hh: 330, lpg_hh: 260, coal_hh: 0, heating: 0, urban: 1636 },
  { name: "江西", region: "华东", gas_volume: 194000, gas_pop: 700, gas_hh: 260, lpg_hh: 160, coal_hh: 10, heating: 0, urban: 1576 },
  { name: "山东", region: "华东", gas_volume: 1178000, gas_pop: 3610, gas_hh: 1560, lpg_hh: 140, coal_hh: 0, heating: 159300, urban: 5646 },
  { name: "河南", region: "华中", gas_volume: 620000, gas_pop: 1900, gas_hh: 760, lpg_hh: 180, coal_hh: 20, heating: 32500, urban: 2640 },
  { name: "湖北", region: "华中", gas_volume: 549000, gas_pop: 1650, gas_hh: 640, lpg_hh: 200, coal_hh: 15, heating: 0, urban: 2416 },
  { name: "湖南", region: "华中", gas_volume: 284000, gas_pop: 900, gas_hh: 340, lpg_hh: 240, coal_hh: 10, heating: 0, urban: 1796 },
  { name: "广东", region: "华南", gas_volume: 1270000, gas_pop: 3310, gas_hh: 1045, lpg_hh: 969, coal_hh: 0, heating: 0, urban: 6501 },
  { name: "广西", region: "华南", gas_volume: 157000, gas_pop: 700, gas_hh: 250, lpg_hh: 200, coal_hh: 13, heating: 0, urban: 1618 },
  { name: "海南", region: "华南", gas_volume: 39000, gas_pop: 180, gas_hh: 60, lpg_hh: 110, coal_hh: 0, heating: 0, urban: 321 },
  { name: "重庆", region: "西南", gas_volume: 526000, gas_pop: 1650, gas_hh: 640, lpg_hh: 90, coal_hh: 5, heating: 0, urban: 1582 },
  { name: "四川", region: "西南", gas_volume: 865000, gas_pop: 2700, gas_hh: 1080, lpg_hh: 160, coal_hh: 10, heating: 0, urban: 3050 },
  { name: "贵州", region: "西南", gas_volume: 126000, gas_pop: 560, gas_hh: 210, lpg_hh: 90, coal_hh: 8, heating: 0, urban: 872 },
  { name: "云南", region: "西南", gas_volume: 60000, gas_pop: 330, gas_hh: 120, lpg_hh: 130, coal_hh: 5, heating: 0, urban: 890 },
  { name: "西藏", region: "西南", gas_volume: 4300, gas_pop: 36, gas_hh: 12, lpg_hh: 7, coal_hh: 0, heating: 180, urban: 168 },
  { name: "陕西", region: "西北", gas_volume: 556000, gas_pop: 1300, gas_hh: 500, lpg_hh: 80, coal_hh: 6, heating: 28900, urban: 1303 },
  { name: "甘肃", region: "西北", gas_volume: 254000, gas_pop: 600, gas_hh: 220, lpg_hh: 55, coal_hh: 3, heating: 14100, urban: 784 },
  { name: "青海", region: "西北", gas_volume: 171000, gas_pop: 190, gas_hh: 65, lpg_hh: 12, coal_hh: 0, heating: 2800, urban: 192 },
  { name: "宁夏", region: "西北", gas_volume: 161000, gas_pop: 230, gas_hh: 80, lpg_hh: 20, coal_hh: 1, heating: 10800, urban: 304 },
  { name: "新疆", region: "西北", gas_volume: 500000, gas_pop: 730, gas_hh: 375, lpg_hh: 29, coal_hh: 2, heating: 38600, urban: 1300 }
];

function buildSample() {
  const list = [];
  SAMPLE_BASE.forEach(p => {
    SAMPLE_YEARS.forEach((year, i) => {
      const factor = 1 - (3 - i) * 0.07; // 越早年份越小，仅演示
      list.push({
        province: p.name,
        region: p.region,
        year,
        gas_volume: Math.round(p.gas_volume * factor),
        gas_pop: Math.round(p.gas_pop * factor),
        gas_hh: Math.round(p.gas_hh * 10000 * factor),
        lpg_hh: Math.round(p.lpg_hh * 10000 * (1 + (3 - i) * 0.05)),
        coal_hh: Math.round(p.coal_hh * 10000 * (1 + (3 - i) * 0.2)),
        heating_area: Math.round(p.heating * factor),
        urban_area: p.urban * (1 - (3 - i) * 0.03),
        city_pop: Math.round(p.gas_pop * 0.9 * factor)
      });
    });
  });
  return list;
}

const SERIES = window.REAL_SERIES || buildSample();
