// Tính các quan hệ gần của từng người từ cây: cha mẹ, vợ chồng, anh chị em, con (R8).
import type { Nut, QuanHe } from './cay.ts';

export interface QuanHeGan<T> {
  cha_me: T[];
  vo_chong: T[];
  anh_chi_em: T[];
  cac_con: T[];
}

type NguoiCoChaMe = QuanHe & { cha_me_con_lai?: string | undefined };

/**
 * Cha hoặc mẹ thứ hai: người ghi trong cha_me_con_lai, hoặc người vợ hay chồng
 * duy nhất trong node cha. Nếu node cha có nhiều vợ chồng mà tệp không ghi rõ,
 * thì không đoán.
 */
function chaMeConLai<T extends NguoiCoChaMe>(con: T, nutCha: Nut<T>): T | undefined {
  if (con.cha_me_con_lai) return nutCha.vo_chong.find((v) => v.ma === con.cha_me_con_lai);
  return nutCha.vo_chong.length === 1 ? nutCha.vo_chong[0] : undefined;
}

export function tinhQuanHe<T extends NguoiCoChaMe>(goc: Nut<T>): Map<string, QuanHeGan<T>> {
  const ketQua = new Map<string, QuanHeGan<T>>();

  const xet = (nut: Nut<T>, nutCha?: Nut<T>) => {
    const cacCon = nut.cac_con.map((n) => n.nguoi);
    const conLai = nutCha && chaMeConLai(nut.nguoi, nutCha);
    ketQua.set(nut.nguoi.ma, {
      cha_me: nutCha ? [nutCha.nguoi, ...(conLai ? [conLai] : [])] : [],
      vo_chong: nut.vo_chong,
      anh_chi_em: nutCha ? nutCha.cac_con.map((n) => n.nguoi).filter((n) => n !== nut.nguoi) : [],
      cac_con: cacCon,
    });
    for (const nguoi of nut.vo_chong) {
      ketQua.set(nguoi.ma, {
        cha_me: [],
        vo_chong: [nut.nguoi],
        anh_chi_em: [],
        cac_con: cacCon.filter((con) => chaMeConLai(con, nut) === nguoi),
      });
    }
    for (const con of nut.cac_con) xet(con, nut);
  };
  xet(goc);
  return ketQua;
}
