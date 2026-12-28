const SOLAR={'1-1':'Tết Dương lịch','3-2':'Ngày thành lập Đảng','14-2':'Valentine','8-3':'Quốc tế Phụ nữ','26-3':'Ngày thành lập Đoàn','30-4':'Ngày Giải phóng miền Nam','1-5':'Quốc tế Lao động','19-5':'Ngày sinh Chủ tịch Hồ Chí Minh','1-6':'Quốc tế Thiếu nhi','27-7':'Ngày Thương binh – Liệt sĩ','2-9':'Quốc khánh','20-10':'Ngày Phụ nữ Việt Nam','20-11':'Ngày Nhà giáo Việt Nam','22-12':'Ngày thành lập QĐND Việt Nam','24-12':'Đêm Giáng sinh','25-12':'Giáng sinh'};
const LUNAR={'1-1':'Tết Nguyên đán','2-1':'Mùng 2 Tết','3-1':'Mùng 3 Tết','15-1':'Tết Nguyên tiêu','10-3':'Giỗ Tổ Hùng Vương','15-4':'Lễ Phật đản','5-5':'Tết Đoan ngọ','15-7':'Lễ Vu Lan','15-8':'Tết Trung thu','9-9':'Tết Trùng cửu','23-12':'Ông Công ông Táo'};
export function holidays(s,lunar){
 const [,m,d]=s.split('-').map(Number),result=[];
 if(SOLAR[d+'-'+m])result.push({name:SOLAR[d+'-'+m],kind:'Dương lịch'});
 if(!lunar.leap&&LUNAR[lunar.day+'-'+lunar.month])result.push({name:LUNAR[lunar.day+'-'+lunar.month],kind:'Âm lịch'});
 return result;
}
