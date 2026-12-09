"""Check the offline Profile video, its practice example and legacy segment data."""
import csv
from pathlib import Path
from shutil import which

from playwright.sync_api import expect, sync_playwright


HTML = Path(__file__).resolve().parents[1] / 'docs/product-layer-analytics-hub.html'
ORIGIN = 'https://hub.test/'


def check_profile_flow(page):
    page.goto(ORIGIN + '#analysis')
    features = page.locator('.hi-feature')
    expect(features).to_have_count(3)
    assert [el.get_attribute('href') for el in features.all()] == [
        '#analysis/partner', '#analysis/superapp', '#analysis/segments'
    ]
    # The published version stored indices of the selected gender and age band.
    page.evaluate("""localStorage.setItem('freedom.product-layer.analytics.hub.2.insights.segmentDraft',
        JSON.stringify({ name: 'Сохранённая аудитория', gender: '0', age: '1' }))""")
    features.nth(2).click()
    expect(page.locator('.ps-total')).to_have_text('7 175')
    with page.expect_download() as event:
        page.get_by_role('button', name='Выгрузить сегмент · CSV').click()
    with event.value.path().open(encoding='utf-8-sig', newline='') as f:
        reader = csv.reader(f, delimiter=';')
        assert next(reader) == ['demo_profile_id']
        ids = [row[0] for row in reader]
    assert len(ids) == len(set(ids)) == 7175
    assert all(value.startswith('DEMO-ARB-') for value in ids)

    page.goto(ORIGIN + '#knowledge')
    page.locator('.hc-video-feature').click()
    playlist = page.locator('.hc-playlist a')
    expect(playlist).to_have_count(3)
    for clip in playlist.all():
        clip.click()
        page.wait_for_function("document.querySelector('video').readyState >= 2")
        player = page.locator('video')
        assert player.evaluate("v => v.videoWidth === 1280 && v.currentSrc.startsWith('data:video/mp4;')")
        player.evaluate("v => { v.currentTime = v.duration * .6; }")
        page.wait_for_function("!document.querySelector('video').seeking")

    playlist.first.click()
    page.locator('.hc-video-practice').click()
    expect(page.locator('.ps-exclusion [data-rule]')).to_have_count(2)
    expect(page.locator('.ps-exclusion select[data-edit=mode]')).to_have_value('any')
    expect(page.locator('[name=segmentName]')).to_have_value('Аудитория без покупок у партнёров')
    page.locator('[name=segmentName]').fill('Мой вариант примера')
    page.reload()
    expect(page.locator('[name=segmentName]')).to_have_value('Мой вариант примера')
    page.goto(ORIGIN + '#analysis/segments')
    expect(page.locator('[name=segmentName]')).to_have_value('Сохранённая аудитория')
    expect(page.locator('.ps-total')).to_have_text('7 175')


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        for width in (1366, 390):
            page = browser.new_page(viewport={'width': width, 'height': 850}, reduced_motion='reduce')
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))

            def serve_file(route):
                if route.request.url == ORIGIN:
                    route.fulfill(path=HTML, content_type='text/html; charset=utf-8')
                else:
                    errors.append(route.request.url)
                    route.abort()

            page.route('**/*', serve_file)
            check_profile_flow(page)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            assert not errors, errors
            page.close()
        browser.close()
    print('Profile examples, offline videos, legacy draft and segment export passed.')


if __name__ == '__main__':
    main()
