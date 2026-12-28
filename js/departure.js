// Lục Nhâm (a traditional convention attributed to Lý Thuần Phong).
// Remainder of (lunar day + lunar month + one-based double-hour - 2) / 6.
// Both half-days repeat. This is NOT the hoàng đạo hour table.
const STATES=[
 {name:'Không Vong',good:false,desc:'Theo dân gian: nên thận trọng, dễ gặp trở ngại.'},
 {name:'Đại An',good:true,desc:'Theo dân gian: thuận cho khởi hành, cầu bình an.'},
 {name:'Tốc Hỷ',good:true,desc:'Theo dân gian: thuận cho gặp gỡ, mong tin vui.'},
 {name:'Lưu Niên',good:false,desc:'Theo dân gian: việc có thể chậm, nên kiên nhẫn.'},
 {name:'Xích Khẩu',good:false,desc:'Theo dân gian: chú ý lời nói, tránh tranh cãi.'},
 {name:'Tiểu Cát',good:true,desc:'Theo dân gian: thuận cho giao tiếp, giao dịch.'}
];
export function departure(lunar,hours){
 return hours.map(h=>({...h,...STATES[(lunar.day+lunar.month+(h.i%6+1)-2)%6]}));
}
