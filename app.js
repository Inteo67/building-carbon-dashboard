/* app.js —— 看板交互逻辑（纯前端，ECharts）
 * 数据：住建部《城市建设统计年鉴》2017-2020（real_data.js，真实数据）
 */
(function () {
  "use strict";

  if (typeof echarts === "undefined" || typeof SERIES === "undefined") {
    document.getElementById("summary").textContent = "加载失败：请检查网络（ECharts CDN）或数据文件。";
    return;
  }

  const YEARS = [...new Set(SERIES.map(r => r.year))].sort((a, b) => a - b);
  const MIN_YEAR = YEARS[0];
  const MAX_YEAR = YEARS[YEARS.length - 1];

  const state = { year: MAX_YEAR, province: "ALL", topN: 15 };

  const yearSel = document.getElementById("yearSel");
  const provSel = document.getElementById("provSel");
  const topNSel = document.getElementById("topN");
  const resetBtn = document.getElementById("resetBtn");
  const summaryEl = document.getElementById("summary");
  const findingsList = document.getElementById("findingsList");

  const charts = {
    bar: echarts.init(document.getElementById("barChart")),
    donut: echarts.init(document.getElementById("donutChart")),
    line: echarts.init(document.getElementById("lineChart")),
    scatter: echarts.init(document.getElementById("scatterChart"))
  };

  const PROVINCES = [...new Set(SERIES.map(r => r.province))];

  const REGION_COLORS = {
    "华东": "#3b82c4",
    "华南": "#2ca02c",
    "华北": "#d64545",
    "华中": "#f59f2e",
    "东北": "#8e6bb8",
    "西北": "#b07a4f",
    "西南": "#19b3a6"
  };

  const GAS_TYPES = [
    { key: "gas_hh", name: "天然气", color: "#1b9e93" },
    { key: "lpg_hh", name: "液化石油气", color: "#f59f2e" },
    { key: "coal_hh", name: "人工煤气", color: "#8e6bb8" }
  ];

  /* 初始化筛选器 */
  YEARS.slice().reverse().forEach(y => yearSel.add(new Option(y + " 年", String(y))));
  yearSel.value = String(state.year);
  PROVINCES.forEach(p => provSel.add(new Option(p, p)));

  const rowsOf = y => SERIES.filter(r => r.year === y);
  const sum = (rows, key) => rows.reduce((s, r) => s + (r[key] || 0), 0);

  function fmtGas(v) {
    return v >= 10000 ? (v / 10000).toFixed(2) + " 亿m³" : Math.round(v) + " 万m³";
  }

  function fmtHh(v) {
    return v >= 10000 ? (v / 10000).toFixed(1) + " 万户" : Math.round(v) + " 户";
  }

  function fmtArea(v) {
    return v >= 10000 ? (v / 10000).toFixed(1) + " 亿m²" : Math.round(v) + " 万m²";
  }

  /* 柱状图：各省天然气供气量，点击柱子选中省份 */
  function renderBar() {
    let rows = rowsOf(state.year).slice().sort((a, b) => b.gas_volume - a.gas_volume);
    if (state.topN < rows.length) rows = rows.slice(0, state.topN);

    charts.bar.setOption({
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
        formatter: ps => {
          const p = ps[0];
          return p.name + "<br/>天然气供气量：" + fmtGas(p.value);
        }
      },
      grid: { left: 10, right: 30, top: 20, bottom: state.topN > 15 ? 80 : 40, containLabel: true },
      xAxis: {
        type: "category",
        data: rows.map(r => r.province),
        axisLabel: { rotate: state.topN > 15 ? 45 : 0, fontSize: 11 }
      },
      yAxis: { type: "value", name: "万m³", nameTextStyle: { color: "#5b6b7c" } },
      series: [{
        type: "bar",
        barMaxWidth: 26,
        data: rows.map(r => ({
          value: r.gas_volume,
          itemStyle: {
            color: r.province === state.province ? "#1b9e93" : "#4c7ba6",
            borderRadius: [4, 4, 0, 0]
          }
        }))
      }]
    }, true);

    charts.bar.off("click");
    charts.bar.on("click", p => {
      state.province = p.name;
      provSel.value = p.name;
      render();
    });
  }

  /* 环形图：三类燃气用气户数构成 */
  function donutData() {
    const rows = rowsOf(state.year);
    if (state.province === "ALL") {
      return GAS_TYPES.map(t => ({ name: t.name, value: sum(rows, t.key), color: t.color }));
    }
    const r = rows.find(x => x.province === state.province);
    return GAS_TYPES.map(t => ({ name: t.name, value: r[t.key] || 0, color: t.color }));
  }

  function renderDonut() {
    const data = donutData();
    const total = data.reduce((s, d) => s + d.value, 0) || 1;
    charts.donut.setOption({
      tooltip: {
        trigger: "item",
        formatter: p => p.name + "<br/>" + fmtHh(p.value) + "（" + ((p.value / total) * 100).toFixed(1) + "%）"
      },
      legend: { bottom: 0, icon: "circle", textStyle: { fontSize: 11 } },
      series: [{
        type: "pie",
        radius: ["46%", "70%"],
        center: ["50%", "44%"],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: "#fff", borderWidth: 2, borderRadius: 6 },
        label: { show: true, formatter: "{b}\n{d}%", fontSize: 11 },
        data
      }]
    }, true);
  }

  /* 折线图：全国供气量趋势 + 选中省份 */
  function renderLine() {
    const series = [{
      name: "全国总量",
      type: "line",
      smooth: true,
      data: YEARS.map(y => sum(rowsOf(y), "gas_volume")),
      lineStyle: { width: 3, color: "#1f4e79" },
      itemStyle: { color: "#1f4e79" },
      areaStyle: { opacity: 0.08 }
    }];

    if (state.province !== "ALL") {
      series.push({
        name: state.province,
        type: "line",
        smooth: true,
        yAxisIndex: 1,
        data: YEARS.map(y => {
          const r = SERIES.find(x => x.province === state.province && x.year === y);
          return r ? r.gas_volume : null;
        }),
        lineStyle: { width: 2, color: "#1b9e93", type: "dashed" },
        itemStyle: { color: "#1b9e93" }
      });
    }

    charts.line.setOption({
      tooltip: {
        trigger: "axis",
        formatter: ps => ps.map(p => p.seriesName + "：" + fmtGas(p.value)).join("<br/>")
      },
      legend: { top: 0, textStyle: { fontSize: 12 } },
      grid: { left: 10, right: 60, top: 30, bottom: 30, containLabel: true },
      xAxis: { type: "category", data: YEARS.map(String), boundaryGap: false },
      yAxis: [
        { type: "value", name: "万m³", nameTextStyle: { color: "#5b6b7c" } },
        { type: "value", name: "万m³", nameTextStyle: { color: "#5b6b7c" }, splitLine: { show: false } }
      ],
      series
    }, true);
  }

  /* 散点图：建成区面积 vs 天然气供气量，按区域着色 */
  function renderScatter() {
    const rows = rowsOf(state.year);
    charts.scatter.setOption({
      tooltip: {
        formatter: p => {
          const r = rows.find(x => x.province === p.data.name);
          if (!r) return p.data.name;
          const perCapita = r.gas_pop > 0 ? (r.gas_volume / r.gas_pop).toFixed(0) : "-";
          return r.province +
            "<br/>天然气供气量：" + fmtGas(r.gas_volume) +
            "<br/>建成区面积：" + Math.round(r.urban_area) + " km²" +
            "<br/>用气人口：" + r.gas_pop.toFixed(0) + " 万人" +
            "<br/>用气户数：" + fmtHh(r.gas_hh) +
            "<br/>集中供热面积：" + (r.heating_area > 0 ? fmtArea(r.heating_area) : "无") +
            "<br/>人均年供气量：" + perCapita + " m³/人";
        }
      },
      legend: { top: 0, textStyle: { fontSize: 11 } },
      grid: { left: 10, right: 30, top: 34, bottom: 36, containLabel: true },
      xAxis: { type: "value", name: "建成区面积（km²）", nameTextStyle: { color: "#5b6b7c" }, scale: true },
      yAxis: { type: "value", name: "供气量（万m³）", nameTextStyle: { color: "#5b6b7c" }, scale: true },
      series: [{
        type: "scatter",
        symbolSize: d => 7 + d[1] / 300000,
        emphasis: { focus: "series" },
        data: rows.map(r => ({
          name: r.province,
          value: [r.urban_area, r.gas_volume],
          itemStyle: { color: REGION_COLORS[r.region] }
        }))
      }]
    }, true);
  }

  /* 顶部汇总 */
  function renderSummary() {
    const nat = sum(rowsOf(state.year), "gas_volume");
    let text = state.year + " 年 · 全国城市天然气供气总量约 <b>" + (nat / 10000).toFixed(2) + "</b> 亿m³";
    if (state.province !== "ALL") {
      const r = SERIES.find(x => x.province === state.province && x.year === state.year);
      if (r) text += " · " + state.province + " 约 <b>" + (r.gas_volume / 10000).toFixed(2) + "</b> 亿m³";
    }
    summaryEl.innerHTML = text;
  }

  /* 结论区：全部由真实数据自动计算 */
  function renderFindings() {
    const cur = rowsOf(state.year);
    const natNow = sum(cur, "gas_volume");
    const natMin = sum(rowsOf(MIN_YEAR), "gas_volume");
    const span = state.year - MIN_YEAR;
    const growth = span > 0 ? ((Math.pow(natNow / natMin, 1 / span) - 1) * 100) : 0;

    const hhNow = GAS_TYPES.map(t => ({ name: t.name, v: sum(cur, t.key) }));
    const hhTotal = hhNow.reduce((s, x) => s + x.v, 0) || 1;
    const hShare = hhNow.map(x => ({ name: x.name, pct: (x.v / hhTotal) * 100 }));
    const coalNow = sum(cur, "coal_hh");
    const coalMin = sum(rowsOf(MIN_YEAR), "coal_hh");

    const heating = cur.slice().sort((a, b) => b.heating_area - a.heating_area);
    const hTop = heating.slice(0, 3);
    const hTotal = sum(cur, "heating_area") || 1;
    const hTopShare = (sum(hTop, "heating_area") / hTotal) * 100;

    const perCapita = cur
      .filter(r => r.gas_pop > 0)
      .map(r => ({ name: r.province, v: r.gas_volume / r.gas_pop }))
      .sort((a, b) => b.v - a.v);

    const gasShare = hShare.find(x => x.name === "天然气");
    const lpgShare = hShare.find(x => x.name === "液化石油气");
    const coalShare = hShare.find(x => x.name === "人工煤气");

    const items = [
      "<b>总量增长</b>：全国城市天然气供气总量由 " + MIN_YEAR + " 年 " + fmtGas(natMin) + " 增至 " +
        state.year + " 年 " + fmtGas(natNow) + "，年均增长约 <b>" + growth.toFixed(1) + "%</b>（分省口径加总）。",
      "<b>燃气结构升级</b>：" + state.year + " 年天然气用气户数占 " + gasShare.pct.toFixed(1) +
        "%，液化石油气 " + lpgShare.pct.toFixed(1) + "%，人工煤气仅 " + coalShare.pct.toFixed(1) +
        "%；人工煤气户数由 " + MIN_YEAR + " 年 " + fmtHh(coalMin) + " 降至 " + state.year + " 年 " +
        fmtHh(coalNow) + "，传统燃气加速退出。",
      "<b>区域特征</b>：集中供热几乎全部集中在北方——" + state.year + " 年供热面积前三为 " +
        hTop.map(r => r.province + "（" + fmtArea(r.heating_area) + "）").join("、") +
        "，合计占全国 " + hTopShare.toFixed(1) + "%。",
      "<b>强度视角</b>：含工商业口径的人均年供气量最高的是 " + perCapita[0].name + "（" +
        perCapita[0].v.toFixed(0) + " m³/人），最低的是 " + perCapita[perCapita.length - 1].name + "（" +
        perCapita[perCapita.length - 1].v.toFixed(0) + " m³/人）。"
    ];
    findingsList.innerHTML = items.map(t => "<li>" + t + "</li>").join("");
  }

  function render() {
    renderBar();
    renderDonut();
    renderLine();
    renderScatter();
    renderSummary();
    renderFindings();

    document.getElementById("barTitle").textContent =
      "各省城市天然气供气量（" + state.year + " 年" + (state.province !== "ALL" ? " · 已选中 " + state.province : "") + "）";
    document.getElementById("donutTitle").textContent =
      (state.province === "ALL" ? "全国" : state.province) + "燃气用气户数构成（" + state.year + "）";
    document.getElementById("lineTitle").textContent =
      state.province === "ALL" ? "全国城市天然气供气量趋势" : state.province + " 与全国供气量趋势对比";
    document.getElementById("scatterTitle").textContent =
      "建成区面积 vs 天然气供气量（" + state.year + " 年 · 按区域着色）";
  }

  yearSel.addEventListener("change", () => { state.year = +yearSel.value; render(); });
  provSel.addEventListener("change", () => { state.province = provSel.value; render(); });
  topNSel.addEventListener("change", () => { state.topN = +topNSel.value; render(); });
  resetBtn.addEventListener("click", () => {
    state.year = MAX_YEAR;
    state.province = "ALL";
    state.topN = 15;
    yearSel.value = String(MAX_YEAR);
    provSel.value = "ALL";
    topNSel.value = "15";
    render();
  });

  window.addEventListener("resize", () => Object.values(charts).forEach(c => c.resize()));
  render();
})();
