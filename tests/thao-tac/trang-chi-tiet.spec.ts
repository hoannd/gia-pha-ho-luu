import { expect, test, type Page } from '@playwright/test';

const dong = (page: Page, ten: string) =>
  page.locator('dl > div').filter({ has: page.locator('dt').getByText(ten, { exact: true }) }).locator('dd');
const nguoiThan = (page: Page, nhom: string) => dong(page, nhom).getByRole('link');

test('có đủ thông tin của một người (R9, R10)', async ({ page }) => {
  await page.goto('./nguoi/ng-b002/');
  await expect(page).toHaveTitle('Lưu Văn B | Gia phả họ Lưu');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lưu Văn B');
  await expect(dong(page, 'Ngày sinh')).toHaveText('12/03/1950');
  await expect(dong(page, 'Giới tính')).toHaveText('Nam');
  await expect(dong(page, 'Nơi sinh')).toHaveText('Hà Nội');
  await expect(dong(page, 'Quê quán')).toHaveText('Nam Định');
  await expect(dong(page, 'Tình trạng')).toHaveText('Còn sống');
  await expect(page.getByRole('heading', { name: 'Quá trình công tác' })).toBeVisible();
  const anh = page.getByRole('img', { name: 'Ảnh chân dung của Lưu Văn B' });
  await expect.poll(() => anh.evaluate((a: HTMLImageElement) => a.naturalWidth)).toBeGreaterThan(0);
});

test('người thân được tính từ quan hệ trong tệp (R8)', async ({ page }) => {
  await page.goto('./nguoi/ng-g007/');
  await expect(nguoiThan(page, 'Cha mẹ')).toHaveText(['Lưu Văn D', 'Lê Thị M']);
  await expect(nguoiThan(page, 'Anh chị em')).toHaveText(['Lưu Thị P']);

  await page.goto('./nguoi/ng-n011/');
  await expect(nguoiThan(page, 'Vợ chồng')).toHaveText(['Lưu Văn D']);
  await expect(nguoiThan(page, 'Các con')).toHaveText(['Lưu Thị P']);
});

test('link trong tệp Markdown dẫn tới trang của người đó (R2)', async ({ page }) => {
  await page.goto('./nguoi/ng-b002/');
  await page.locator('.van-ban').getByRole('link', { name: 'Lưu Thị C' }).click();
  await expect(page).toHaveURL(/\/gia-pha-ho-luu\/nguoi\/ng-c003\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lưu Thị C');
  await page.getByRole('link', { name: 'Về cây gia phả' }).click();
  await expect(page.getByRole('tree')).toBeVisible();
});

test('thiếu thông tin thì ghi rõ, không để trống', async ({ page }) => {
  await page.goto('./nguoi/ng-t016/');
  await expect(dong(page, 'Ngày sinh')).toHaveText('Không rõ');
  await expect(dong(page, 'Quê quán')).toHaveText('Không rõ');
  await expect(page.getByRole('img', { name: 'Chưa có ảnh' })).toBeVisible();
  await expect(page.locator('.van-ban')).toContainText('Chưa có thông tin.');
});

test('mọi link và ảnh trên mọi trang đều mở được', async ({ page, request }) => {
  const daXem = new Set<string>();
  const canXem = [new URL('./', test.info().project.use.baseURL).href];
  while (canXem.length > 0) {
    const url = canXem.pop()!;
    if (daXem.has(url)) continue;
    daXem.add(url);
    const traLoi = await request.get(url);
    expect(traLoi.status(), url).toBe(200);
    if (!traLoi.headers()['content-type']?.includes('text/html')) continue;
    await page.goto(url);
    canXem.push(
      ...(await page.locator('a[href], img[src], link[href]').evaluateAll((ds) =>
        ds.map((d) => (d as HTMLAnchorElement).href || (d as HTMLImageElement).src).map((u) => u.split('#')[0]!),
      )),
    );
  }
  // Trang chủ và trang của 16 người.
  expect([...daXem].filter((u) => u.endsWith('/'))).toHaveLength(17);
});
