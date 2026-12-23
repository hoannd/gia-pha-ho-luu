// Lệnh "npm run kiem-tra": in lỗi dữ liệu và dừng bước render nếu có lỗi.
import { kiemTra } from './kiem-tra.ts';

const thuMuc = process.argv[2] ?? 'src/content/nguoi';
const { nguoi, loi } = kiemTra(thuMuc);

if (loi.length === 0) {
  console.log(`Đã kiểm tra ${nguoi.length} người. Không có lỗi.`);
} else {
  console.error(`Tìm thấy ${loi.length} lỗi trong dữ liệu gia phả. Website chưa được render.`);
  let tepTruoc = '';
  for (const { tep, vi_tri, noi_dung } of loi) {
    if (tep !== tepTruoc) console.error(`\n${tep}`);
    console.error(`  - ${vi_tri ? `${vi_tri}: ` : ''}${noi_dung}`);
    tepTruoc = tep;
    // Trên GitHub Actions, dòng này đưa lỗi lên trang tóm tắt của lần chạy.
    if (process.env['GITHUB_ACTIONS']) {
      console.log(`::error file=${thuMuc}/${tep},title=${tep}::${vi_tri ? `${vi_tri}: ` : ''}${noi_dung}`);
    }
  }
  process.exitCode = 1;
}
