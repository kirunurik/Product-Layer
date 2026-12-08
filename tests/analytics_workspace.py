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


def onboarding_progress(context):
    page = context.new_page()
    page.goto(ORIGIN)
    progress = page.get_by_role('progressbar', name='Прогресс подключения')
    expect(progress).to_have_attribute('aria-valuemax', '9')
    expect(progress).to_have_attribute('aria-valuenow', '0')
    expect(page.locator('#services li')).to_have_count(4)
    page.locator('#progress-details').click()
    expect(page.locator('#progress-dialog li')).to_have_count(9)
    page.keyboard.press('Escape')

    page.get_by_role('checkbox', name='Amplitude').check()
    expect(progress).to_have_attribute('aria-valuenow', '1')
    for key, value in {
        'name': 'Сауле Тестова', 'co': 'Arbuz', 'pos': 'Аналитик', 'dep': 'Продукт',
        'phone': '+7 701 000 00 00', 'email': 'test@example.test'
    }.items():
        page.locator(f'[data-group="applicant"][data-key="{key}"]').fill(value)
    # Reusable contacts also complete the DWH applicant milestone.
    expect(progress).to_have_attribute('aria-valuenow', '2')
    page.locator('.ac-flow button[type="submit"]').click()
    expect(progress).to_have_attribute('aria-valuenow', '3')
    service = page.locator('#services li').filter(has_text='Amplitude')
    expect(service).to_contain_text('На согласовании')
    page.locator('.ac-demo summary').click()
    page.locator('[data-approve="bolat"]').click()
    expect(progress).to_have_attribute('aria-valuenow', '3')
    page.locator('#acc-return-reason').fill('Уточните должность сотрудника.')
    page.locator('[data-return]').click()
    page.reload()
    expect(progress).to_have_attribute('aria-valuenow', '2')
    expect(service).to_contain_text('Нужны правки')
    expect(page.locator('#module-root')).to_contain_text('Уточните должность сотрудника.')


def responsive_journey(context):
    page = context.new_page()
    page.goto(ORIGIN)
    for width in (320, 390, 768, 1440):
        page.set_viewport_size({'width': width, 'height': 900})
        for section in ('access', 'transfer', 'taxonomy'):
            page.locator(f'#stepper a[href="#{section}"]').click()
            expect(page.locator(f'#stepper a[href="#{section}"]')).to_have_attribute('aria-current', 'step')
            expect(page.get_by_role('progressbar')).to_have_attribute('aria-valuenow', '0')
            expect(page.locator('#services li:visible')).to_have_count(4)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), (width, section)
        page.locator('#reports-mode').click()
        expect(page.get_by_role('heading', name='Портрет клиента', level=1)).to_be_visible()
        page.locator('#setup-mode').click()
        expect(page.locator('[data-platform="amplitude"]')).to_be_visible()


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        for check in [drafts_and_skip_link, report_round_trip, onboarding_progress, responsive_journey]:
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
    print('Analytics navigation, report handoff, drafts, onboarding progress and responsive layouts passed.')


if __name__ == '__main__':
    main()
