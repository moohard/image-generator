import { test, expect } from '@playwright/test'

test.describe('Web Image Generator', () => {
  test('homepage loads with dark theme', async ({ page }) => {
    await page.goto('/')
    
    // Verifikasi dark mode
    const htmlClass = await page.locator('html').getAttribute('class')
    expect(htmlClass).toContain('dark')
    
    // Verifikasi judul halaman
    await expect(page).toHaveTitle(/Web Image Generator/)
    
    // Screenshot untuk bukti
    await page.screenshot({ path: '.sisyphus/evidence/task-24-homepage.png' })
  })

  test('generator tab is visible with form elements', async ({ page }) => {
    await page.goto('/')
    
    // Cek textarea prompt
    await expect(page.locator('textarea#prompt')).toBeVisible()
    
    // Cek tombol generate
    await expect(page.getByRole('button', { name: /Buat Gambar/i })).toBeVisible()
    
    // Cek toggle enhancement
    await expect(page.locator('#enhance-toggle')).toBeVisible()
  })

  test('navigation shows correct links', async ({ page }) => {
    await page.goto('/')
    
    // Cek navigation links
    await expect(page.getByRole('link', { name: 'Generator' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Galeri' })).toBeVisible()
  })

  test('prompt templates are visible', async ({ page }) => {
    await page.goto('/')
    
    // Cek ada template section
    await expect(page.getByText('Template Prompt')).toBeVisible()
  })

  test('empty state shows placeholder text', async ({ page }) => {
    await page.goto('/')
    
    // Cek empty state text
    await expect(page.getByText(/Hasil gambar akan muncul di sini/i)).toBeVisible()
  })
})
