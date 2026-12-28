import { MANSIONS_28, NAYIN_60, CAN, CHI, GODS_12, STARS_12 } from './constants.js';
import { jdn } from './core.js';
import { get_construction_index, get_god_index } from './almanac.js';
export { get_12_stars, get_12_gods, get_12_constructions, get_day_type } from './almanac.js';
const HOANG_DAO_GOD_INDEXES = [0, 1, 4, 5, 7, 10];
export function get_28_mansions(jd) {
    const tuIndex = (jd + 11) % 28;
    return MANSIONS_28[tuIndex];
}
export function get_sexagenary_index(canIndex, chiIndex) {
    return (6 * canIndex - 5 * chiIndex + 60) % 60;
}
export function get_nayin_element(nayinName) {
    if (nayinName.indexOf("Kim") !== -1)
        return "Kim";
    if (nayinName.indexOf("Mộc") !== -1)
        return "Mộc";
    if (nayinName.indexOf("Thủy") !== -1)
        return "Thủy";
    if (nayinName.indexOf("Hỏa") !== -1 || nayinName.indexOf("Hoả") !== -1)
        return "Hỏa";
    if (nayinName.indexOf("Thổ") !== -1)
        return "Thổ";
    return "";
}
export function get_nayin_by_can_chi(canIndex, chiIndex) {
    const name = NAYIN_60[get_sexagenary_index(canIndex, chiIndex)];
    return {
        name,
        element: get_nayin_element(name),
        can: CAN[canIndex],
        chi: CHI[chiIndex]
    };
}
export function get_nayin(jd) {
    return get_nayin_by_can_chi((jd + 9) % 10, (jd + 1) % 12);
}
export const GOOD_CONSTRUCTIONS_FOR_ACTIVITY = {
    wedding: ["Định", "Thành", "Khai"],
    construction: ["Định", "Thành", "Khai"],
    travel: ["Kiến", "Mãn", "Thành", "Khai"],
    opening: ["Mãn", "Định", "Thành", "Khai"],
    moving: ["Định", "Thành", "Khai"],
    investment: ["Mãn", "Thành", "Thu", "Khai"]
};
const ACTIVITY_NAMES = {
    wedding: 'Cưới hỏi',
    construction: 'Xây nhà, khởi công',
    travel: 'Di chuyển, xuất hành',
    opening: 'Khai trương, khai giảng',
    moving: 'Chuyển nhà',
    investment: 'Đầu tư, kinh doanh'
};
export function check_good_day(jd, activity, options) {
    const star = STARS_12[get_construction_index(jd, options)];
    const godIndex = get_god_index(jd, options);
    const god = GODS_12[godIndex];
    const isHoangDao = HOANG_DAO_GOD_INDEXES.indexOf(godIndex) !== -1;
    const goodList = GOOD_CONSTRUCTIONS_FOR_ACTIVITY[activity] || [];
    const trucOk = goodList.indexOf(star.name) !== -1;
    const isGood = isHoangDao && trucOk;
    const activityName = ACTIVITY_NAMES[activity] || activity;
    const dayLabel = `Ngày Trực ${star.name}, ${god.name} (${isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'})`;
    return {
        star,
        god,
        activity,
        good: isGood,
        description: isGood
            ? `${dayLabel} - TỐT cho ${activityName}`
            : `${dayLabel} - KHÔNG TỐT cho ${activityName}`
    };
}
export function find_good_days(month, year, activity, options) {
    const goodDays = [];
    const start = jdn(1, month, year);
    const end = month === 12 ? jdn(1, 1, year + 1) : jdn(1, month + 1, year);
    for (let jd = start; jd < end; jd++) {
        const result = check_good_day(jd, activity, options);
        if (result.good) {
            goodDays.push({
                day: jd - start + 1,
                month,
                year,
                jd,
                star: result.star,
                god: result.god ? result.god.name : ''
            });
        }
    }
    return goodDays;
}
