// Các thao tác trên cây ở trang chủ, theo Bảng 5 của tài liệu yêu cầu và mẫu
// Tree View của W3C: https://www.w3.org/WAI/ARIA/apg/patterns/treeview/
// Chạy trong trình duyệt của người xem.

const NUT = '[role="treeitem"]';

export function khoiTaoCay(cay: HTMLElement) {
  const con = (nut: HTMLElement, chon: string) => nut.querySelector<HTMLElement>(`:scope > ${chon}`);
  const cacConCua = (nut: HTMLElement) => con(nut, '[role="group"]');
  const tomTatCua = (nut: HTMLElement) => con(nut, '.tom-tat')!;
  const nutChua = (phanTu: Element) => phanTu.closest<HTMLElement>(NUT);
  const nutChaCua = (nut: HTMLElement) => nut.parentElement!.closest<HTMLElement>(NUT);
  const dangMo = (nut: HTMLElement) => nut.getAttribute('aria-expanded') === 'true';
  const cacNutDangHien = () =>
    [...cay.querySelectorAll<HTMLElement>(NUT)].filter((nut) => !nut.closest('[role="group"][hidden]'));

  /** Chỉ một node nhận phím Tab, các node khác đi tới bằng phím mũi tên. */
  function toi(nut: HTMLElement | null | undefined, tuyChon?: FocusOptions) {
    if (!nut) return;
    cay.querySelector(`${NUT}[tabindex="0"]`)?.setAttribute('tabindex', '-1');
    nut.setAttribute('tabindex', '0');
    nut.focus(tuyChon);
  }

  function moCacCon(nut: HTMLElement, mo: boolean) {
    const nhom = cacConCua(nut);
    if (!nhom) return;
    nut.setAttribute('aria-expanded', String(mo));
    nhom.hidden = !mo;
  }

  const moTomTat = (nut: HTMLElement, mo: boolean) => {
    tomTatCua(nut).hidden = !mo;
  };

  const linkTen = (suKien: MouseEvent) => (suKien.target as Element).closest<HTMLAnchorElement>('a.ten');

  cay.addEventListener('click', (suKien) => {
    const phanTu = suKien.target as Element;
    const nut = nutChua(phanTu);
    if (!nut) return;
    if (phanTu.closest('.mui-ten')) {
      moCacCon(nut, !dangMo(nut));
    } else if (linkTen(suKien)) {
      // Ctrl, Shift hoặc Cmd + click: để trình duyệt mở link như bình thường.
      if (suKien.ctrlKey || suKien.metaKey || suKien.shiftKey) return;
      suKien.preventDefault();
      // Chỉ mở, không đóng: click đúp gồm hai lần click đơn.
      moTomTat(nut, true);
    } else if (phanTu.closest('.dong-tom-tat')) {
      moTomTat(nut, false);
    } else {
      return;
    }
    toi(nut, { preventScroll: true });
  });

  cay.addEventListener('dblclick', (suKien) => {
    const link = linkTen(suKien);
    if (link) window.open(link.href, '_blank', 'noopener');
  });

  cay.addEventListener('keydown', (suKien) => {
    if (suKien.ctrlKey || suKien.metaKey || suKien.altKey) return;
    const phanTu = suKien.target as HTMLElement;
    const nut = nutChua(phanTu);
    if (!nut) return;

    if (suKien.key === 'Escape' && !tomTatCua(nut).hidden) {
      moTomTat(nut, false);
      toi(nut);
      return;
    }
    // Khi đang ở link hoặc nút trong thumbnail, các phím giữ nghĩa bình thường.
    if (phanTu !== nut) return;

    const hien = cacNutDangHien();
    const viTri = hien.indexOf(nut);
    switch (suKien.key) {
      case 'ArrowDown':
        toi(hien[viTri + 1]);
        break;
      case 'ArrowUp':
        toi(hien[viTri - 1]);
        break;
      case 'ArrowRight':
        if (dangMo(nut)) toi(cacConCua(nut)?.querySelector<HTMLElement>(NUT));
        else moCacCon(nut, true);
        break;
      case 'ArrowLeft':
        if (dangMo(nut)) moCacCon(nut, false);
        else toi(nutChaCua(nut));
        break;
      case 'Home':
        toi(hien[0]);
        break;
      case 'End':
        toi(hien.at(-1));
        break;
      case 'Enter':
      case ' ':
        moTomTat(nut, true);
        break;
      default:
        return;
    }
    suKien.preventDefault();
  });
}
