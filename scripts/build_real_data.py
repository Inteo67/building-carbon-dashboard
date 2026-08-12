# -*- coding: utf-8 -*-
"""从住建部《城市建设统计年鉴》(2017-2020) 提取分省真实数据，生成 real_data.js

说明：2015/2016 年鉴的燃气/供热/用地表为"分组资料"（按城市级别），
无分省口径；分省表自 2017 年起提供，故本看板采用 2017-2020 四年。

数据来源（住建部官网，无需登录）：
  https://www.mohurd.gov.cn/gongkai/fdzdgknr/sjfb/tjxx/jstjnj/index.html

用法：
  python scripts/build_real_data.py

输出：
  real_data.js（看板自动优先使用；data.js 中的示例数据停用）

提取指标（全部按省分列，单位见代码注释）：
  7-2-1 城市天然气     : 供气总量(万立方米)、用气人口(万人)、用气户数(户)
  7-3-1 液化石油气     : 用气户数(户)
  7-1-1 人工煤气       : 用气户数(户)
  8-1   城市集中供热   : 供热面积(万平方米)
  2-1   人口和建设用地 : 城区人口(万人)、建成区面积(平方公里)
"""

import json
import os
import sys

import xlrd

BASE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data_raw")
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "real_data.js")

YEARS = [2017, 2018, 2019, 2020]

PROVINCES = [
    "北京", "天津", "河北", "山西", "内蒙古", "辽宁", "吉林", "黑龙江",
    "上海", "江苏", "浙江", "安徽", "福建", "江西", "山东",
    "河南", "湖北", "湖南", "广东", "广西", "海南",
    "重庆", "四川", "贵州", "云南", "西藏",
    "陕西", "甘肃", "青海", "宁夏", "新疆",
]

REGIONS = {
    "北京": "华北", "天津": "华北", "河北": "华北", "山西": "华北", "内蒙古": "华北",
    "辽宁": "东北", "吉林": "东北", "黑龙江": "东北",
    "上海": "华东", "江苏": "华东", "浙江": "华东", "安徽": "华东", "福建": "华东",
    "江西": "华东", "山东": "华东",
    "河南": "华中", "湖北": "华中", "湖南": "华中",
    "广东": "华南", "广西": "华南", "海南": "华南",
    "重庆": "西南", "四川": "西南", "贵州": "西南", "云南": "西南", "西藏": "西南",
    "陕西": "西北", "甘肃": "西北", "青海": "西北", "宁夏": "西北", "新疆": "西北",
}

# 指标 -> (sheet, 表头关键字)
TARGETS = {
    "gas_volume": ("7-2-1", "供气总量"),
    "gas_pop": ("7-2-1", "用气人口"),
    "gas_hh": ("7-2-1", "用气户数"),
    "lpg_hh": ("7-3-1", "用气户数"),
    "coal_hh": ("7-1-1", "用气户数"),
    "heating_area": ("8-1", "供热面积"),
    "urban_area": ("2-1", "建成区面积"),
    "city_pop": ("2-1", "城区人口"),
}


def cell_text(c):
    if c.ctype == 2:  # number
        v = c.value
        if v != v:  # NaN
            return ""
        return str(int(v)) if v == int(v) else str(round(v, 4))
    return str(c.value).strip() if c.value else ""


def find_column(sh, keyword):
    """在表头区（前 4 行）按关键字找列号，返回首个匹配"""
    for r in range(min(4, sh.nrows)):
        for c in range(sh.ncols):
            txt = cell_text(sh.cell(r, c)).replace(" ", "").replace("\n", "").replace("\r", "")
            if keyword in txt:
                return c
    return None


def extract_rows(sh, col):
    """提取 31 省数据：第 0 列为省份名，col 为指标列"""
    out = {}
    for r in range(sh.nrows):
        name = cell_text(sh.cell(r, 0))
        if name in PROVINCES:
            raw = cell_text(sh.cell(r, col))
            try:
                out[name] = float(raw)
            except (ValueError, TypeError):
                out[name] = 0.0
    return out


def main():
    series = []
    problems = []
    totals = {}
    national = {}  # 来自各文件"历年表"的全国总计，用于交叉校验

    for year in YEARS:
        path = os.path.join(BASE, f"mohurd_city_yearbook_{year}.xls")
        if not os.path.exists(path):
            problems.append(f"{year}: 文件不存在 {path}")
            continue
        wb = xlrd.open_workbook(path)
        sheets = set(wb.sheet_names())
        data = {}
        for key, (sheet, kw) in TARGETS.items():
            if sheet not in sheets:
                problems.append(f"{year}: 缺少表 {sheet}（{key}）")
                continue
            sh = wb.sheet_by_name(sheet)
            col = find_column(sh, kw)
            if col is None:
                problems.append(f"{year}: 表 {sheet} 找不到关键字 {kw}")
                continue
            data[key] = extract_rows(sh, col)

        # 交叉校验：全国历年城市燃气情况（表 7）中的天然气供气总量与用气人口
        if "7" in sheets:
            sh7 = wb.sheet_by_name("7")
            for r in range(sh7.nrows):
                cells = [cell_text(sh7.cell(r, c)) for c in range(sh7.ncols)]
                if cells and cells[0].strip() == str(year):
                    national[year] = cells
                    break

        for prov in PROVINCES:
            record = {
                "province": prov,
                "region": REGIONS[prov],
                "year": year,
                "gas_volume": data.get("gas_volume", {}).get(prov, 0),
                "gas_pop": data.get("gas_pop", {}).get(prov, 0),
                "gas_hh": data.get("gas_hh", {}).get(prov, 0),
                "lpg_hh": data.get("lpg_hh", {}).get(prov, 0),
                "coal_hh": data.get("coal_hh", {}).get(prov, 0),
                "heating_area": data.get("heating_area", {}).get(prov, 0),
                "urban_area": data.get("urban_area", {}).get(prov, 0),
                "city_pop": data.get("city_pop", {}).get(prov, 0),
            }
            series.append(record)

        totals[year] = {
            "gas_volume": sum(data.get("gas_volume", {}).values()),
            "gas_pop": sum(data.get("gas_pop", {}).values()),
            "gas_hh": sum(data.get("gas_hh", {}).values()),
            "heating_area": sum(data.get("heating_area", {}).values()),
            "provinces": sum(1 for p in PROVINCES if data.get("gas_volume", {}).get(p, 0) > 0),
        }

    for y, t in totals.items():
        extra = ""
        if y in national:
            extra = f" | 年鉴历年表: {national[y][3] if len(national[y]) > 3 else '?'}"
        print(f"{y}: 省汇总供气量 {t['gas_volume']:,.0f} 万m3 | 用气人口 {t['gas_pop']:,.0f} 万 | "
              f"供气户数 {t['gas_hh']:,.0f} 户 | 供热面积 {t['heating_area']:,.0f} 万m2 | 有效省份 {t['provinces']}{extra}")

    if problems:
        print("\n[问题]", *problems, sep="\n  ")

    with open(OUT, "w", encoding="utf-8") as f:
        f.write("// 由 scripts/build_real_data.py 自动生成，请勿手改\n")
        f.write("// 数据来源：住建部《城市建设统计年鉴》(2015-2020)\n")
        f.write("// 单位：gas_volume 万m3 / gas_pop 万人 / *hh 户 / heating_area 万m2 / urban_area km2 / city_pop 万人\n")
        f.write("window.REAL_SERIES = [\n")
        for rec in series:
            f.write(json.dumps(rec, ensure_ascii=False) + ",\n")
        f.write("];\n")

    print(f"\n已生成 {OUT}，共 {len(series)} 行（{len(series)//6} 省 × 6 年）")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
