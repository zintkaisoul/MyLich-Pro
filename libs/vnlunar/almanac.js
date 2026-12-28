import { CAN, CHI, SOLAR_TERMS, STARS_12, CONSTRUCTIONS_12, GODS_12 } from './constants.js';
import { jdn, jdn2date, get_lunar_date, get_sun_longitude } from './core.js';
export const DEFAULT_ALMANAC_OPTIONS = {
    trucBasis: 'solar_term',
    godBasis: 'lunar',
    timeZone: 7
};
const HOANG_DAO_GOD_INDEXES = [0, 1, 4, 5, 7, 10];
export function resolve_almanac_options(options) {
    var _a, _b, _c;
    return {
        trucBasis: (_a = options === null || options === void 0 ? void 0 : options.trucBasis) !== null && _a !== void 0 ? _a : DEFAULT_ALMANAC_OPTIONS.trucBasis,
        godBasis: (_b = options === null || options === void 0 ? void 0 : options.godBasis) !== null && _b !== void 0 ? _b : DEFAULT_ALMANAC_OPTIONS.godBasis,
        timeZone: (_c = options === null || options === void 0 ? void 0 : options.timeZone) !== null && _c !== void 0 ? _c : DEFAULT_ALMANAC_OPTIONS.timeZone
    };
}
function assert_jd(jd, fn) {
    if (typeof jd !== 'number' || !isFinite(jd) || jd < 100000) {
        throw new TypeError(`${fn}(jd, options?) nhận Julian Day Number (vd. jdn(8, 11, 2025)). ` +
            `Chữ ký cũ ${fn}(lunarDay, lunarMonth) của v1.x đã bị bỏ vì cho kết quả sai.`);
    }
}
export function get_day_chi_index(jd) {
    return (jd + 1) % 12;
}
export function get_day_can_index(jd) {
    return (jd + 9) % 10;
}
export function get_solar_term_index(jd, timeZone = 7) {
    return get_sun_longitude(jd + 1, timeZone);
}
export function solar_term_index_to_month_chi(termIndex) {
    return (Math.floor(((termIndex - 21 + 24) % 24) / 2) + 2) % 12;
}
export function get_solar_term(jd, timeZone = 7) {
    const index = get_solar_term_index(jd, timeZone);
    return {
        index,
        name: SOLAR_TERMS[index],
        month_chi: solar_term_index_to_month_chi(index)
    };
}
export function get_month_chi(jd, basis = 'lunar', timeZone = 7) {
    if (basis === 'solar_term') {
        return solar_term_index_to_month_chi(get_solar_term_index(jd, timeZone));
    }
    const [dd, mm, yy] = jdn2date(jd);
    const lunar = get_lunar_date(dd, mm, yy);
    return (lunar.month + 1) % 12;
}
export function get_construction_index(jd, options) {
    const opts = resolve_almanac_options(options);
    const monthChi = get_month_chi(jd, opts.trucBasis, opts.timeZone);
    return (get_day_chi_index(jd) - monthChi + 12) % 12;
}
export function get_12_constructions(jd, options) {
    assert_jd(jd, 'get_12_constructions');
    return CONSTRUCTIONS_12[get_construction_index(jd, options)];
}
export function get_12_stars(jd, options) {
    assert_jd(jd, 'get_12_stars');
    return STARS_12[get_construction_index(jd, options)];
}
export function get_god_index(jd, options) {
    const opts = resolve_almanac_options(options);
    const monthChi = get_month_chi(jd, opts.godBasis, opts.timeZone);
    const start = ((monthChi - 2 + 12) % 6) * 2;
    return (get_day_chi_index(jd) - start + 12) % 12;
}
export function get_12_gods(jd, options) {
    assert_jd(jd, 'get_12_gods');
    return GODS_12[get_god_index(jd, options)];
}
export function get_day_type(jd, options) {
    assert_jd(jd, 'get_day_type');
    const index = get_god_index(jd, options);
    const god = GODS_12[index];
    const isHoangDao = HOANG_DAO_GOD_INDEXES.indexOf(index) !== -1;
    const label = god.alias ? `${god.name} (${god.alias})` : god.name;
    return {
        type: isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo',
        star: god.name,
        good: isHoangDao,
        bad: !isHoangDao,
        desc: isHoangDao
            ? `Ngày Hoàng Đạo (${label}) - Tốt, thuận lợi`
            : `Ngày Hắc Đạo (${label}) - Xấu, nên tránh việc lớn`
    };
}
function make_pillar(canIndex, chiIndex) {
    return {
        can: CAN[canIndex],
        chi: CHI[chiIndex],
        can_index: canIndex,
        chi_index: chiIndex,
        can_chi: `${CAN[canIndex]} ${CHI[chiIndex]}`
    };
}
export function get_hours_can_chi(jd) {
    const dayCan = get_day_can_index(jd);
    const result = [];
    for (let chi = 0; chi < 12; chi++) {
        const can = (dayCan * 2 + chi) % 10;
        const start = (chi * 2 + 23) % 24;
        const end = (chi * 2 + 1) % 24;
        result.push(Object.assign(Object.assign({}, make_pillar(can, chi)), { period: `${start}h-${end}h` }));
    }
    return result;
}
export function get_four_pillars(dd, mm, yyyy, hour = 0, minute = 0, timeZone = 7) {
    void minute;
    const baseJd = jdn(dd, mm, yyyy);
    const dayJd = hour >= 23 ? baseJd + 1 : baseJd;
    const [, sMonth, sYear] = jdn2date(dayJd);
    const term = get_solar_term(dayJd, timeZone);
    const monthChi = term.month_chi;
    let pillarYear = sYear;
    if (sMonth <= 2 && (monthChi === 0 || monthChi === 1)) {
        pillarYear = sYear - 1;
    }
    const yearCan = (pillarYear + 6) % 10;
    const yearChi = (pillarYear + 8) % 12;
    const canDan = ((yearCan % 5) * 2 + 2) % 10;
    const monthCan = (canDan + (monthChi - 2 + 12) % 12) % 10;
    const dayCan = get_day_can_index(dayJd);
    const dayChi = get_day_chi_index(dayJd);
    const hourChi = Math.floor((hour + 1) / 2) % 12;
    const hourCan = (dayCan * 2 + hourChi) % 10;
    return {
        year: make_pillar(yearCan, yearChi),
        month: make_pillar(monthCan, monthChi),
        day: make_pillar(dayCan, dayChi),
        hour: make_pillar(hourCan, hourChi),
        day_jd: dayJd,
        solar_term: term.name
    };
}
