"""将清洗后的工程/碳排放 CSV 转换为 real_data.js

用法：
    python csv_to_js.py 输入.csv > real_data.js

CSV 必须包含以下列（carbon 单位：万吨 CO2；area 单位：亿 m2；
share 为百分比，五项合计 100）：
    province,region,year,carbon,area,
    heating_share,cooling_share,lighting_share,cooking_water_share,appliance_share
"""

import csv
import json
import sys

REQUIRED = [
    "province", "region", "year", "carbon", "area",
    "heating_share", "cooling_share", "lighting_share",
    "cooking_water_share", "appliance_share",
]


def main(path):
    with open(path, "r", encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))

    if not rows:
        sys.exit("CSV 为空")

    missing = [c for c in REQUIRED if c not in rows[0]]
    if missing:
        sys.exit("缺少列：" + ", ".join(missing))

    print("// 由 scripts/csv_to_js.py 自动生成，请勿手改")
    print("window.REAL_SERIES = [")
    for r in rows:
        item = {
            "province": r["province"].strip(),
            "region": r["region"].strip(),
            "year": int(float(r["year"])),
            "carbon": float(r["carbon"]),
            "area": float(r["area"]),
            "shares": {
                "heating": float(r["heating_share"]),
                "cooling": float(r["cooling_share"]),
                "lighting": float(r["lighting_share"]),
                "cookingWater": float(r["cooking_water_share"]),
                "appliance": float(r["appliance_share"]),
            },
        }
        print(json.dumps(item, ensure_ascii=False) + ",")
    print("];")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
