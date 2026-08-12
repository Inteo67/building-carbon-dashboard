/* app.js —— 看板交互逻辑（纯前端，ECharts） */
(function () {
  "use strict";

  if (typeof echarts === "undefined" || typeof SERIES === "undefined") {
    document.getElementById("summary").textContent = "加载失败：请检查网络（ECharts CDN）或 data.js 是否存在。";
    return;
  }

  const state = { year: 2020, province: "ALL", topN: 15 };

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

  const CATEGORIES = [
    { key: "heating", name: "供暖", color: "#d64545" },
    { key: "cooling", name: "制冷", color: "#3b82c4" },
    { key: "lighting", name: "照明", color: "#f5c542" },
    { key: "cookingWater", name: "炊事及热水", color: "#19b3a6" },
    { key: "appliance", name: "家电及其他", color: "#8e6bb8" }
  ];

  /* 初始化筛选器 */
  YEARS.slice().reverse().forEach(y => yearSel.add(new Option(y + " 年", String(y))));
  yearSel.value = String(state.year);
  PROVINCES.forEach(p => provSel.add(new Option(p, p)));

  const rowsOf = y => SERIES.filter(r => r.year === y);
  const totalCarbon = rows => rows.reduce((s, r) => s + r.carbon, 0);

  function fmtWan(v) {
    if (v === null || v === undefined) return "-";
    return v >= 10000 ? (v / 10000).toFixed(2) + " 亿吨" : Math.round(v) + " 万吨";
  }

  /* 柱状图：各省排放对比，点击柱子选中省份 */
  function renderBar() {
    let rows = rowsOf(state.year).slice().sort((a, b) => b.carbon - a.carbon);
    if (state.topN < rows.length) rows = rows.slice(0, state.topN);

    charts.bar.setOption({
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
        formatter: ps => {
          const p = ps[0];
          return p.name + "<br/>碳排放：" + fmtWan(p.value);
        }
      },
      grid: { left: 10, right: 30, top: 20, bottom: state.topN > 15 ? 80 : 40, containLabel: true },
      xAxis: {
        type: "category",
        data: rows.map(r => r.province),
        axisLabel: { rotate: state.topN > 15 ? 45 : 0, fontSize: 11 }
      },
      yAxis: { type: "value", name: "万吨 CO₂", nameTextStyle: { color: "#5b6b7c" } },
      series: [{
        type: "bar",
        barMaxWidth: 26,
        data: rows.map(r => ({
          value: r.carbon,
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

  /* 环形图：终端用途构成 */
  function donutData() {
    const rows = rowsOf(state.year);
    if (state.province === "ALL") {
      const w = { heating: 0, cooling: 0, lighting: 0, cookingWater: 0, appliance: 0 };
      rows.forEach(r => {
        CATEGORIES.forEach(c => { w[c.key] += r.shares[c.key] * r.carbon; });
      });
      const total = totalCarbon(rows) || 1;
      return CATEGORIES.map(c => ({ name: c.name, value: +(w[c.key] / total).toFixed(1), color: c.color }));
    }
    const r = rows.find(x => x.province === state.province);
    return CATEGORIES.map(c => ({ name: c.name, value: r.shares[c.key], color: c.color }));
  }

  function renderDonut() {
    charts.donut.setOption({
      tooltip: { trigger: "item", formatter: "{b}<br/>{c}%" },
      legend: { bottom: 0, icon: "circle", textStyle: { fontSize: 11 } },
      series: [{
        type: "pie",
        radius: ["46%", "70%"],
        center: ["50%", "44%"],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: "#fff", borderWidth: 2, borderRadius: 6 },
        label: { show: true, formatter: "{b}\n{c}%", fontSize: 11 },
        data: donutData()
      }]
    }, true);
  }

  /* 折线图：全国总量 + 选中省份趋势 */
  function renderLine() {
    const series = [{
      name: "全国总量",
      type: "line",
      smooth: true,
      data: YEARS.map(y => totalCarbon(rowsOf(y))),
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
          return r ? r.carbon : null;
        }),
        lineStyle: { width: 2, color: "#1b9e93", type: "dashed" },
        itemStyle: { color: "#1b9e93" }
      });
    }

    charts.line.setOption({
      tooltip: {
        trigger: "axis",
        formatter: ps => ps.map(p => p.seriesName + "：" + fmtWan(p.value)).join("<br/>")
      },
      legend: { top: 0, textStyle: { fontSize: 12 } },
      grid: { left: 10, right: 60, top: 30, bottom: 30, containLabel: true },
      xAxis: { type: "category", data: YEARS.map(String), boundaryGap: false },
      yAxis: [
        { type: "value", name: "万吨 CO₂", nameTextStyle: { color: "#5b6b7c" } },
        { type: "value", name: "万吨 CO₂", nameTextStyle: { color: "#5b6b7c" }, splitLine: { show: false } }
      ],
      series
    }, true);
  }

  /* 散点图：建筑面积 vs 碳排放，按区域着色 */
  function renderScatter() {
    const rows = rowsOf(state.year);
    charts.scatter.setOption({
      tooltip: {
        formatter: p => {
          const r = rows.find(x => x.province === p.data.name);
          if (!r) return p.data.name;
          const intensity = (r.carbon / (r.area * 10000)).toFixed(3);
          return r.province + "<br/>建筑面积：" + r.area.toFixed(1) + " 亿m²<br/>碳排放：" + fmtWan(r.carbon) +
            "<br/>单位面积强度：" + intensity + " tCO₂/m²";
        }
      },
      legend: { top: 0, textStyle: { fontSize: 11 } },
      grid: { left: 10, right: 30, top: 34, bottom: 36, containLabel: true },
      xAxis: { type: "value", name: "建筑面积（亿m²）", nameTextStyle: { color: "#5b6b7c" }, scale: true },
      yAxis: { type: "value", name: "碳排放（万吨CO₂）", nameTextStyle: { color: "#5b6b7c" }, scale: true },
      series: [{
        type: "scatter",
        symbolSize: d => 7 + d[1] / 1200,
        emphasis: { focus: "series" },
        data: rows.map(r => ({
          name: r.province,
          value: [r.area, r.carbon],
          itemStyle: { color: REGION_COLORS[r.region] }
        }))
      }]
    }, true);
  }

  /* 顶部汇总 */
  function renderSummary() {
    const total = totalCarbon(rowsOf(state.year));
    let text = state.year + " 年 · 全国样本合计约 <b>" + (total / 10000).toFixed(2) + "</b> 亿吨 CO₂";
    if (state.province !== "ALL") {
      const r = SERIES.find(x => x.province === state.province && x.year === state.year);
      if (r) text += " · " + state.province + " 约 <b>" + fmtWan(r.carbon) + "</b>";
    }
    summaryEl.innerHTML = text;
  }

  /* 结论区：随筛选自动计算 */
  function renderFindings() {
    const rows = rowsOf(state.year);
    const total = totalCarbon(rows);
    const sorted = rows.slice().sort((a, b) => b.carbon - a.carbon);
    const top3 = sorted.slice(0, 3);
    const top3Share = (totalCarbon(top3) / total * 100).toFixed(1);

    const north = ["华北", "东北", "西北"];
    const south = ["华南", "西南"];
    const weightedAvg = (regionArr, key) => {
      const rs = rows.filter(r => regionArr.includes(r.region));
      const w = totalCarbon(rs) || 1;
      return rs.reduce((s, r) => s + r.shares[key] * r.carbon / w, 0).toFixed(1);
    };

    const intensity = rows
      .map(r => ({ name: r.province, v: r.carbon / (r.area * 10000) }))
      .sort((a, b) => a.v - b.v);

    const items = [
      "<b>" + state.year + " 年样本合计</b>：31 个省份建筑运行碳排放约 " + (total / 10000).toFixed(2) +
        " 亿吨 CO₂（示例口径，仅用于演示分析流程）。",
      "<b>头部集中</b>：" + top3.map(r => r.province).join("、") + " 三地合计占 " + top3Share +
        "%，与经济总量分布基本一致。",
      "<b>南北差异</b>：华北/东北/西北平均供暖占比约 " + weightedAvg(north, "heating") +
        "%，华南/西南制冷 + 家电占比约 " + (+weightedAvg(south, "cooling") + +weightedAvg(south, "appliance")).toFixed(1) +
        "%——双碳政策需要分区域施策，而不是一刀切。",
      "<b>强度视角</b>：单位面积排放强度最低的是 " + intensity[0].name + "（" + intensity[0].v.toFixed(3) +
        " tCO₂/m²），最高的是 " + intensity[intensity.length - 1].name + "（" +
        intensity[intensity.length - 1].v.toFixed(3) + " tCO₂/m²）。"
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
      "各省建筑运行碳排放（" + state.year + " 年" + (state.province !== "ALL" ? " · 已选中 " + state.province : "") + "）";
    document.getElementById("donutTitle").textContent =
      state.province === "ALL" ? "全国终端用途构成（碳排放加权）" : state.province + " 终端用途构成";
    document.getElementById("lineTitle").textContent =
      state.province === "ALL" ? "全国排放趋势（2015–2020）" : state.province + " 与全国趋势对比";
    document.getElementById("scatterTitle").textContent =
      "建筑面积 vs 碳排放（" + state.year + " 年 · 按区域着色）";
  }

  yearSel.addEventListener("change", () => { state.year = +yearSel.value; render(); });
  provSel.addEventListener("change", () => { state.province = provSel.value; render(); });
  topNSel.addEventListener("change", () => { state.topN = +topNSel.value; render(); });
  resetBtn.addEventListener("click", () => {
    state.year = 2020;
    state.province = "ALL";
    state.topN = 15;
    yearSel.value = "2020";
    provSel.value = "ALL";
    topNSel.value = "15";
    render();
  });

  window.addEventListener("resize", () => Object.values(charts).forEach(c => c.resize()));
  render();
})();
