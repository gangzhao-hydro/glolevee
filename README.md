# GloLevee

[Open the GloLevee interactive atlas](https://gangzhao-hydro.github.io/glolevee/)

Explore the Global River Levee Database and compare simulated 100-year flood depths. Switch between English and Chinese in the site header.

## Explore the maps

- **[Levee parameters](https://gangzhao-hydro.github.io/glolevee/)** opens on the merged protection standard. Switch to the unprotected fraction, standard source or static potentially protected side. Select a channel or search by city or reach ID.
- **[Compare standards](https://gangzhao-hydro.github.io/glolevee/?view=compare)** shows r42 on the left and the 27 December 2026 update on the right. Switch between synchronized panels and a swipe divider. Inspect either panel for both return periods, their sources and the difference in years. The [source map](https://gangzhao-hydro.github.io/glolevee/?view=compare&metric=source) distinguishes reported, inferred and fallback values.
- **[Flood comparison](https://gangzhao-hydro.github.io/glolevee/?view=flood)** shows 100-year water depths. Compare no levees, FLOPROS and GloLevee side by side or with the swipe divider. Select a cell to read all three depths and the difference between the two panels.
- The map shows all positive depths. Inundated area totals include permanent water and use a threshold of 0.10 m.

## Downstream review, 27 December 2026

The latest review covers the final 500 km of model paths at 104 marine outlets draining at least 100,000 km², with a longer trace on the Yellow River. It corrected 37 previously identified mismatches and reviewed replacement sources. On the reviewed downstream paths, applicable city and FAO evidence has priority within each flood type. The review retains separate river, tidal and joint criteria. A system rating or design target may differ from the protection achieved at a particular point.

- [Yellow River at Kaifeng](https://gangzhao-hydro.github.io/glolevee/?view=compare&reach=5294350) shows a system planning target.
- [Columbia at Longview](https://gangzhao-hydro.github.io/glolevee/?view=compare&reach=1024638) uses the mean of a 500-year north-bank design and a 100-year south-bank threshold.
- [Nile, Rosetta branch](https://gangzhao-hydro.github.io/glolevee/?view=compare&reach=3785985) retains the exposure-based estimate.
- [Thurrock](https://gangzhao-hydro.github.io/glolevee/?reach=3249385) uses a tidal defence proxy.

## Reading the results

The 27 December 2026 update matches the additional evidence to the same 205,155 leveed reaches as r42 using the native reach IDs. The [global change map](https://gangzhao-hydro.github.io/glolevee/?view=compare&metric=change&region=world) shows the direction of change in protection return period. The value increased on 18,401 reaches, decreased on 16,756 and stayed the same on 169,998. For example, [reach 3218760](https://gangzhao-hydro.github.io/glolevee/?view=compare&reach=3218760) retained its 100-year value when its source changed.

| Source | r42 | 27 December 2026 |
| --- | ---: | ---: |
| Reported, including plans and regional proxies | 19,414 | 38,643 |
| Inferred | 184,958 | 165,741 |
| Two-year fallback | 783 | 771 |

The flood depth maps and inundated area totals still use the r42 UP3 simulation and the original no-levee and FLOPROS controls. They do not measure the impact of the 27 December standards update. River and tidal protection criteria can inform the equivalent levee height. The river model does not simulate tides, storm surges or gate operation.

- [Wuhan](https://gangzhao-hydro.github.io/glolevee/?view=wuhan) uses [approximate system protection](https://swj.wuhan.gov.cn/tzdt/gzdt/202602/t20260213_2729517.html) on four Yangtze reaches (200 years) and three Han reaches (100 years).
- [Shanghai](https://gangzhao-hydro.github.io/glolevee/?view=shanghai) uses a [1,000-year tidal proxy](https://swj.sh.gov.cn/swyw/20240812/5d55065d81ab4d2299cb718f0349dcd8.html) on four middle and lower Huangpu reaches. Fluvial protection may differ.
- Two [Kiso main-stem reaches](https://gangzhao-hydro.github.io/glolevee/?view=kiso&reach=5701149) use the [200-year planning target](https://www.cbr.mlit.go.jp/kisokaryu/kisosansen-plan/ryuiki/sanko/sanko-8.pdf#page=21).

The r42 review filled 427 missing estimates using the existing exposure and income-group model. The rematch excludes documented mismatches before ranking sources within each hazard. Estimates and regional proxies can differ from local engineering assessments. [Thames reach 3229585](https://gangzhao-hydro.github.io/glolevee/?view=compare&reach=3229585) retains the r42 estimate of 621.24 years. The [Byfleet scheme](https://www.gov.uk/government/publications/sanway-byfleet-flood-alleviation-scheme/sanway-byfleet-flood-alleviation-scheme) protects a part of the River Wey. The Cove Brook embankment also lies on a different channel.

Within each hazard, city sources take priority. A city or FAO sub-basin standard applies throughout the unit unless evidence confines it to a particular project, river or district. The atlas averages applicable values of equal priority after removing duplicates. The higher of the applicable river and tidal criteria sets the merged standard. Regional proxies and planning values do not establish actual protection on individual reaches.

- The two [Neva mouth reaches](https://gangzhao-hydro.github.io/glolevee/?lang=en&reach=3783900) use the [1,000-year design surge of the St Petersburg barrier](https://eprints.hrwallingford.com/id/eprint/858/1/HRPP569_The_St_Petersburg_Flood_Protection_Barrier_-_Design_and_Construction.pdf#page=3) as a system proxy. The value does not establish fluvial protection upstream.
- Three lower Fraser reaches use a 500-year proxy from the [Queensborough perimeter dykes](https://www.newwestcity.ca/media/file/queensborough-community-plan-consolidated-april2023#page=86) and [Richmond dike plan](https://www.richmond.ca/__shared/assets/Dike_Master_Plan_Phase_357759.pdf#page=21).
- Three urban Yangtze reaches at [Nantong](https://www.nantong.gov.cn/ntsrmzf/upload/185bfbe9-e59c-459e-a00b-0e4a3c9ae5fe.pdf#page=14) use the 100-year flood and tide design target. This value excludes island and sea dikes.
- Four Han River reaches in [Seoul](https://dl.nanet.go.kr/detail/MONO1201826636) use a 200-year design flood proxy.

Eight connected [River Thames reaches in Greater London](https://gangzhao-hydro.github.io/glolevee/?view=london) now use a 1,000-year proxy based on [central London’s storm tide defences](https://www.gov.uk/government/publications/thames-estuary-2100-te2100-monitoring-reviews/thames-estuary-2100-10-year-monitoring-review-2021). This 20 December 2026 update applies to the mainstem from reach 3233185 to 3243985. Protection against river flooding may differ. The proxy excludes tributaries and upstream non-tidal reaches.

On 20 December 2026 the authors assigned a 200-year urban planning proxy to 17 leveed reaches intersecting [Tokyo Metropolis](https://gangzhao-hydro.github.io/glolevee/?view=tokyo), using the [MLIT N03 prefectural boundary](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2026.html) for 1 January 2026. The proxy applies to the full 6 arcmin reach. It does not establish achieved protection.

Depths represent a local annual exceedance probability of 1%. The maps combine local frequency estimates, so peaks can occur in different years. The common footprint contains 211,376,333 valid 30 arcsec cells across 27 source maps. At overview scales the depth layer uses the mean of positive depths within each 6 arcmin grid square. A point query always uses the original 30 arcsec value. Missing cells and valid dry cells are handled separately.

The parameter table covers 1,562,463 model reaches including 205,155 predicted leveed reaches. The 30 arcsec traces show representative rivers within 6 arcmin unit catchments. All reach IDs and parameters retain their native 6 arcmin support. Single-cell traces appear as points. For 851 units (five leveed), the native downstream link could not be confirmed. Their popups identify representative paths reconstructed within the same unit using 30 arcsec cell membership, flow directions and upstream area. These paths are for display only. **Fallback (2-year bound)** identifies missing inputs separately from inferred values at the two-year lower bound. The river-side fraction includes the RIDGE distance update. The merged return period and the two-year minimum used for hydraulic conversion are shown separately. Missing FLOPROS values are left blank.

## Study and sources

Gang Zhao, Dai Yamazaki, Shengyu Kang, Xudong Zhou, D. N. Khanh and Yukiko Hirabayashi. *GloLevee: a global river levee parameter database with defended flood hazard maps*. ESSD manuscript, r42.

The hazard layers use GloFAS v4 and CaMa-Flood-GPU simulations for 1979–2025. The geographic context uses CaMa-Flood elevation, Natural Earth boundaries and GHSL UCDB 2025 urban areas. The regional comparison uses the FLOPROS Merged riverine layer. The river-side fraction incorporates distance information derived from [RIDGE by Khanh et al.](https://doi.org/10.5281/zenodo.19199679) under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). The source datasets retain their respective terms. This research atlas is intended for scientific exploration. It does not provide operational flood forecasts or engineering design guidance.

## Local use and updates

The site is self-contained in `docs/`. Open `docs/index.html` in a recent browser or run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` from this directory. All map data are loaded from the same site on demand. Keep the data directory and the catalogue together when updating a release.

GitHub Pages serves the `docs/` folder on the `main` branch. The site does not require a build system, external map keys or a database.


### Flood and tidal criteria

Where multiple criteria apply, the updated parameter table uses the highest applicable return period across river, tidal and combined criteria. City evidence, including plans, takes precedence within each hazard. Urban and FAO values apply within the reporting area, with confirmed mismatches excluded. GRDC and FLOPROS follow the identified river or mainstem proxy.

The reach card separates flood and tidal design criteria for reviewed systems. It also shows the independent exposure-based estimate and the selected hydraulic input. Combined standards apply to a system and do not establish separate ratings. The simulations use river runoff without explicit tidal forcing or gate operation.

- [Xiamen, 5364655](https://gangzhao-hydro.github.io/glolevee/?lang=en&reach=5364655) uses the [200-year tidal criterion](https://www.xmrd.gov.cn/rdlz/rdgb/2021/202112/P020241016591367915534.pdf#page=120). The 50-year criterion applies to flood control and drainage. [Completion record](https://slt.fujian.gov.cn/wzsy/mtjj/202501/t20250122_6706638.htm).
- [Tianjin, 5359110](https://gangzhao-hydro.github.io/glolevee/?lang=en&reach=5359110) uses the [200-year Haihe tidal gate design](https://www.ndrc.gov.cn/fzggw/jgsj/njs/sjdt/202101/t20210114_1264951.html) for the terminal unit only. [Completion record](https://www.chinawater.com.cn/ly/hh_19461/202506/t20250604_1065242.html).
