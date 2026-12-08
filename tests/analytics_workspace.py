"""Regression checks for the offline analytics workspace (Python Playwright / Chromium)."""
from pathlib import Path
from shutil import which
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright


HTML = Path(__file__).resolve().parents[1] / 'docs/product-layer-analytics.html'
ORIGIN = 'https://analytics.test/'


def drafts_and_skip_link(context):
    access = context.new_page()
    data = context.new_page()
    access.goto(ORIGIN + '#access')
    data.goto(ORIGIN + '#transfer')
    access.get_by_role('checkbox', name='Amplitude').check()
    name = access.locator('[data-group="applicant"][data-key="name"]')
    name.fill('Сауле Тестова')
    data.get_by_role('button', name='Добавить вручную').click()
    table = data.get_by_label('Название таблицы', exact=True)
    table.fill('orders_kz')
    access.reload()
    data.reload()
    expect(name).to_have_value('Сауле Тестова')
    expect(table).to_have_value('orders_kz')

    data.locator('.skip-link').focus()
    data.keyboard.press('Enter')
    expect(data).to_have_url(ORIGIN + '#transfer')
    expect(data.locator('main')).to_be_focused()


def report_round_trip(context):
    page = context.new_page()
    page.goto(ORIGIN + '#reports/portrait')
    page.get_by_role('button', name='Продажи', exact=True).click()
    expect(page).to_have_url(ORIGIN + '#reports/sales')
    page.reload()
    expect(page.get_by_role('heading', level=1, name='Продажи')).to_be_visible()
    page.go_back()
    expect(page.get_by_role('heading', level=1, name='Портрет клиента')).to_be_visible()

    page.goto(ORIGIN + '#reports/finance')
    page.locator('[data-rp-transfer]').click()
    page.locator('[data-action="requested"]').click()
    for key, value in {'name':'Сауле Тестова', 'pos':'Аналитик', 'co':'Arbuz', 'phone':'+7 700 000 00 00'}.items():
        page.locator(f'[data-contact="{key}"]').fill(value)
    with page.expect_download() as doc:
        page.locator('[data-action="generate"]').click()
    assert doc.value.suggested_filename.endswith('.docx')
    page.reload()
    page.get_by_role('button', name='К отчёту «Финансовая модель»').click()
    expect(page).to_have_url(ORIGIN + '#reports/finance')
    expect(page.get_by_role('heading', level=1, name='Финансовая модель')).to_be_visible()
    expect(page.locator('[data-rp-transfer]')).to_have_count(0)
    expect(page.locator('[data-rp-file]')).to_have_count(1)
    with page.expect_download() as prepared:
        page.locator('[data-rp-file]').click()
    with ZipFile(prepared.value.path()) as document:
        contents = document.read('word/document.xml').decode()
        assert 'orders' in contents and 'costs' in contents



def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        for check in [drafts_and_skip_link, report_round_trip]:
            with browser.new_context() as context:
                external = []
                def offline(route):
                    if route.request.url == ORIGIN:
                        route.fulfill(content_type='text/html; charset=utf-8', body=HTML.read_bytes())
                    else:
                        external.append(route.request.url)
                        route.abort()
                context.route('**/*', offline)
                check(context)
                assert not external, external
        browser.close()
    print('Analytics navigation, report handoff and independent drafts passed.')


if __name__ == '__main__':
    main()
