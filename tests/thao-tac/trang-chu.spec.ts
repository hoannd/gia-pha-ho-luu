import { expect, test, type Page } from '@playwright/test';

const GOC = 'Lưu Văn A và Phạm Thị K';
const B = 'Lưu Văn B và Trần Thị H';
const D = 'Lưu Văn D, Lê Thị M và Hoàng Thị N';

const nut = (page: Page, ten: string) => page.getByRole('treeitem', { name: ten, exact: true });
const muiTen = (page: Page, ten: string) => nut(page, ten).locator('> .dong > .mui-ten');
const tomTat = (page: Page, ten: string) => nut(page, ten).locator('> .tom-tat');
const tenNguoi = (page: Page, ten: string) => page.locator('a.ten').getByText(ten, { exact: true });
/** Tên các node đang hiện, từ trên xuống. */
const cacNutHien = (page: Page) =>
  page
    .locator('[role=treeitem]:visible')
    .evaluateAll((ds) => ds.map((n) => n.getAttribute('aria-label')));

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test('khi mở trang, cây thu gọn và chỉ có tên (R3, R4)', async ({ page }) => {
  await expect(page).toHaveTitle('Gia phả họ Lưu');
  expect(await cacNutHien(page)).toEqual([GOC]);
  await expect(page.locator('.tom-tat:visible')).toHaveCount(0);
});

test('click vào mũi tên mở rồi ẩn các con trực tiếp, không mở thumbnail (R7)', async ({ page }) => {
  await muiTen(page, GOC).click();
  expect(await cacNutHien(page)).toEqual([GOC, B, 'Lưu Thị C', D]);
  await expect(page.locator('.tom-tat:visible')).toHaveCount(0);
  await expect(muiTen(page, 'Lưu Thị C')).toHaveCount(0);

  await muiTen(page, GOC).click();
  expect(await cacNutHien(page)).toEqual([GOC]);
});

test('click vào tên chỉ mở thumbnail của cả node, nút Đóng ẩn thumbnail (R5)', async ({ page }) => {
  await muiTen(page, GOC).click();
  const cacNut = await cacNutHien(page);
  await tenNguoi(page, 'Trần Thị H').click();

  const the = tomTat(page, B);
  await expect(the).toBeVisible();
  await expect(the.getByRole('heading')).toHaveText(['Lưu Văn B', 'Trần Thị H']);
  await expect(the).toContainText('1950');
  await expect(the).toContainText('Hải Phòng');
  expect(await cacNutHien(page)).toEqual(cacNut);

  await tenNguoi(page, 'Lưu Văn B').click();
  await expect(the).toBeVisible();
  await the.getByRole('button', { name: 'Đóng' }).click();
  await expect(the).toBeHidden();
});

test('click đúp vào tên mở trang của đúng người đó trong tab khác, cây giữ nguyên (R6)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Điện thoại dùng link “Xem chi tiết”');
  await muiTen(page, GOC).click();
  const viTri = await tenNguoi(page, 'Trần Thị H').boundingBox();
  const tabMoi = page.waitForEvent('popup');
  await tenNguoi(page, 'Trần Thị H').dblclick();
  await expect(await tabMoi).toHaveURL(/\/gia-pha-ho-luu\/nguoi\/ng-h008\/$/);

  await expect(page).toHaveURL(/\/gia-pha-ho-luu\/$/);
  await expect(tomTat(page, B)).toBeVisible();
  // Tên không đổi vị trí giữa hai lần click.
  expect(await tenNguoi(page, 'Trần Thị H').boundingBox()).toEqual(viTri);
  expect(page.context().pages()).toHaveLength(2);
});

test('“Xem chi tiết” mở trang của người đó trong tab khác (R6)', async ({ page }) => {
  await tenNguoi(page, 'Lưu Văn A').click();
  const tabMoi = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Xem chi tiết về Phạm Thị K' }).click();
  await expect((await tabMoi).getByRole('heading', { level: 1 })).toHaveText('Phạm Thị K');
});

test('dùng được bằng bàn phím', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Điện thoại không có bàn phím');
  const bam = (...cacPhim: string[]) =>
    cacPhim.reduce((truoc, phim) => truoc.then(() => page.keyboard.press(phim)), Promise.resolve());

  await nut(page, GOC).focus();
  await bam('ArrowRight');
  expect(await cacNutHien(page)).toEqual([GOC, B, 'Lưu Thị C', D]);
  await expect(nut(page, GOC)).toBeFocused();
  await bam('ArrowRight');
  await expect(nut(page, B)).toBeFocused();
  await bam('ArrowDown', 'ArrowDown');
  await expect(nut(page, D)).toBeFocused();
  await bam('Home', 'End', 'ArrowUp');
  await expect(nut(page, 'Lưu Thị C')).toBeFocused();

  await bam('Enter');
  await expect(tomTat(page, 'Lưu Thị C')).toBeVisible();
  await bam('Escape');
  await expect(tomTat(page, 'Lưu Thị C')).toBeHidden();

  await bam('ArrowLeft');
  await expect(nut(page, GOC)).toBeFocused();
  await bam('ArrowLeft');
  expect(await cacNutHien(page)).toEqual([GOC]);
  await expect(page.locator('[role=treeitem][tabindex="0"]')).toHaveCount(1);
});

test('không tràn ngang khi mở hết cây và mọi thumbnail', async ({ page }) => {
  await page.locator('.cay').evaluate((cay) => {
    for (const an of cay.querySelectorAll<HTMLElement>('[hidden]')) an.hidden = false;
  });
  const { rong, manHinh } = await page.evaluate(() => ({
    rong: document.documentElement.scrollWidth,
    manHinh: document.documentElement.clientWidth,
  }));
  expect(rong).toBeLessThanOrEqual(manHinh);
});

test.describe('khi trình duyệt tắt JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('cây mở sẵn và tên là link tới trang chi tiết', async ({ page }) => {
    await expect(nut(page, 'Vũ Văn T')).toBeVisible();
    await expect(tenNguoi(page, 'Vũ Văn T')).toHaveAttribute('href', '/gia-pha-ho-luu/nguoi/ng-t016/');
  });
});
