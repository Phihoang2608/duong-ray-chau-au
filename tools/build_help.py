# Dựng core/help.json cho Trợ lý hỏi đáp: tách luật chơi từng game thành từng mục
import re, json, glob, html, os
out=[]
def tbl(m):
    rows=re.findall(r'<tr[^>]*>(.*?)</tr>',m.group(0),flags=re.S)
    cells=[[re.sub(r'<[^>]+>','',c).strip() for c in re.findall(r'<t[hd][^>]*>(.*?)</t[hd]>',r,flags=re.S)] for r in rows]
    if not cells: return ''
    hd=cells[0] if '<th' in rows[0] else None
    out=[]
    for r in (cells[1:] if hd else cells):
        out.append('; '.join((hd[i]+': ' if hd and i<len(hd) and hd[i] else '')+c for i,c in enumerate(r)))
    return '\n'+'\n'.join(out)+'\n'
def clean(h):
    h=re.sub(r'<table.*?</table>',tbl,h,flags=re.S)
    h=re.sub(r'<(script|style)[^>]*>.*?</\1>',' ',h,flags=re.S)
    h=re.sub(r'</(p|li|tr|div|h3|h4)>','\n',h); h=re.sub(r'<br\s*/?>','\n',h)
    h=re.sub(r'</t[dh]>',' — ',h); h=re.sub(r'<[^>]+>','',h)
    h=html.unescape(h)
    h=re.sub(r'[ \t]+',' ',h); h=re.sub(r' — \n','\n',h); h=re.sub(r'\n\s*\n+','\n',h)
    return h.strip()
for f in sorted(glob.glob('games/*/luat.html')):
    g=f.split('/')[1]; s=open(f,encoding='utf-8').read()
    m=re.search(r'<h1[^>]*>(.*?)</h1>',s,flags=re.S); title=clean(m.group(1)) if m else g
    sub=re.search(r'<p class="sub">(.*?)</p>',s); facts=re.findall(r'<div class="fact"><b>(.*?)</b>(.*?)</div>',s)
    intro=(clean(sub.group(1))+'\n' if sub else '')+'\n'.join(clean(a)+': '+clean(b) for a,b in facts)
    out.append({'g':g,'t':title,'h':'Tổng quan','x':intro,'u':f'games/{g}/luat.html'})
    for sid,body in re.findall(r'<section class="box" id="([^"]+)">(.*?)</section>',s,flags=re.S):
        hm=re.search(r'<h2>(.*?)</h2>',body,flags=re.S)
        head=clean(re.sub(r'<span class="no">.*?</span>','',hm.group(1))) if hm else sid
        txt=clean(body[hm.end():] if hm else body)
        # Thung Lũng Hòa Sắc: bảng 36 thú dài hơn mức cắt, nên chia theo dòng để trợ lý biết đủ mọi con
        parts=[txt[:1800]]
        if g=='thung-lung' and len(txt)>1400:
            parts=['']
            for ln in txt.split('\n'):
                if len(parts[-1])+len(ln)>900: parts.append('')
                parts[-1]+=('\n' if parts[-1] else '')+ln
        for x in parts:
            ten=re.findall(r'^Thú: (.*?);',x,flags=re.M) if len(parts)>1 else []  # tên thú lên đề mục thì hỏi con nào ra con đó
            if x: out.append({'g':g,'t':title,'h':head+(': '+', '.join(ten) if ten else ''),'x':x,'u':f'games/{g}/luat.html#{sid}'})
FAQ=[
 ('Cách chơi với bạn bè','Vào game muốn chơi, bấm "Tạo phòng chơi với bạn bè". Web cho bạn 1 mã phòng 5 ký tự. Gửi mã (hoặc link mời) cho bạn, bạn vào game đó, bấm "Vào phòng bằng mã" rồi nhập mã. Đủ người thì chủ phòng bấm bắt đầu.',''),
 ('Chơi một mình với máy','Trong mỗi game bấm "Chơi với máy". Chọn số máy và độ khó dễ, vừa, khó trước khi chơi.',''),
 ('Phòng giao lưu là gì','Phòng giao lưu giống Discord: tối đa 10 người nói chuyện, bật camera, chia sẻ màn hình (trên máy tính), nhắn tin, gửi sticker và rủ nhau vào game. Trên điện thoại chỉ nghe và nói. Vào từ mục "Phòng giao lưu" ở trang chủ.','giao-luu/'),
 ('Xu, kinh nghiệm và rank','Mỗi ngày đăng nhập nhận quà (xu hoặc kinh nghiệm), đủ 7 ngày liền được rương lớn. Chơi ván, thắng ván và đạt thành tích được cộng kinh nghiệm để lên cấp và lên rank (8 bậc). Xu và cấp mở khóa avatar, khung đẹp trong kho đồ.',''),
 ('Đăng nhập và tài khoản','Bấm ảnh đại diện góc trên để đăng nhập bằng Google hoặc Email. Có tài khoản thì kết bạn, xem ai đang online, mời bạn vào phòng, lưu lịch sử ván và giữ rank, xu.',''),
 ('Cài web thành app','Trên điện thoại bấm "Tải app" ở trang chủ (Android/Chrome) hoặc mở Safari, bấm Chia sẻ, chọn "Thêm vào MH chính" (iPhone). Game mở toàn màn hình như app.',''),
 ('Mua board game thật','Muốn mua bộ board game thật để chơi ở nhà, nhắn shop qua Zalo 0868 660 116 hoặc ghé AlphaZ Toys store trên TikTok Shop, Shopee.',''),
 ('Mất kết nối, bị thoát phòng','Web tự vào lại phòng khi có mạng lại. Nếu vẫn lỗi, tải lại trang rồi vào lại bằng mã phòng cũ. Mạng 4G yếu có thể làm trễ vài giây.',''),
]
for h,x,u in FAQ: out.append({'g':'','t':'1 Ván Board Game','h':h,'x':x,'u':u})
json.dump(out,open('core/help.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print(len(out),'mục',os.path.getsize('core/help.json')//1024,'KB')
