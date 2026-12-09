"""Regression checks for the offline analytics workspace (Python Playwright / Chromium)."""
import re
from pathlib import Path
from shutil import which
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright


HTML = Path(__file__).resolve().parents[1] / 'docs/product-layer-analytics.html'
ORIGIN = 'https://analytics.test/'


def open_work(page):
    page.locator('[data-learning-mode="work"]').click()


def drafts_and_skip_link(context):
    access = context.new_page()
    data = context.new_page()
    access.goto(ORIGIN + '#access')
    data.goto(ORIGIN + '#transfer')
    open_work(access)
    open_work(data)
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

    open_work(page)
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
    for width in (320, 390, 501, 701, 768, 1440):
        page.set_viewport_size({'width': width, 'height': 900})
        for section in ('access', 'transfer', 'taxonomy'):
            page.locator(f'#stepper a[href="#{section}"]').click()
            expect(page.locator(f'#stepper a[href="#{section}"]')).to_have_attribute('aria-current', 'step')
            expect(page.get_by_role('progressbar')).to_have_attribute('aria-valuenow', '0')
            expect(page.locator('#services li:visible')).to_have_count(4)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), (width, section)
            if section == 'access':
                page.locator('[data-learning-mode="learn"]').click()
                page.locator('button[data-lesson-id]').last.scroll_into_view_if_needed()
                page.evaluate('() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))')
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), (width, 'sticky header')
        page.locator('#reports-mode').click()
        open_work(page)
        expect(page.get_by_role('heading', name='Портрет клиента', level=1)).to_be_visible()
        page.locator('#setup-mode').click()
        open_work(page)
        expect(page.locator('[data-platform="amplitude"]')).to_be_visible()


def expect_lesson_count(page, completed, total):
    pattern = rf'(?<!\d){completed}\s*(?:из|/)\s*{total}(?!\d)'
    expect(page.locator('[data-learning-count]')).to_have_text(re.compile(pattern, re.IGNORECASE))


def learning_with_previous_draft(context):
    context.add_init_script("""
        const key = 'freedom.product-layer.analytics.workspace.1.access';
        if (!localStorage.getItem(key)) {
            localStorage.setItem(key, JSON.stringify({
                revision: 1, touched: true, complete: false,
                data: { status: 'draft', platforms: ['amplitude'], applicant: { name: 'Алия Тестова' } }
            }));
        }
    """)
    page = context.new_page()
    page.goto(ORIGIN + '#access')
    expect(page.locator('[data-learning-next]:visible')).to_have_count(1)
    expect(page.locator('#progress-track')).to_have_attribute('aria-valuenow', '1')
    topics = page.locator('button[data-lesson-id]:visible')
    total = topics.count()
    topics.last.click()
    exercise = page.locator('.lesson-exercise:visible')
    exercise.locator('summary').click()
    exercise.get_by_role('button', name='Сразу после получения второй подписи').click()
    expect(exercise.locator('.lesson-answer')).to_contain_text('Попробуйте ещё раз')
    exercise.get_by_role('button', name='После настройки и совместной проверки туннеля').click()
    expect(exercise.locator('.lesson-answer')).to_contain_text('Верно')
    expect_lesson_count(page, 0, total)
    page.locator('[data-learning-next]:visible').click()
    expect_lesson_count(page, 1, total)
    expect(page.locator('[data-learning-next]:visible')).to_have_count(1)
    open_work(page)
    expect(page.get_by_role('checkbox', name='Amplitude')).to_be_checked()
    expect(page.locator('[data-group="applicant"][data-key="name"]')).to_have_value('Алия Тестова')


def lessons_and_practice(context):
    page = context.new_page()
    page.set_viewport_size({'width': 390, 'height': 844})
    page.goto(ORIGIN)
    progress = page.locator('#progress-track')
    headers = page.locator('button[data-lesson-id]:visible')
    active = page.locator('button[data-lesson-id][aria-expanded="true"]:visible')
    advance = page.locator('[data-learning-next]:visible')

    work_selectors = {
        'access': '[data-platform="amplitude"]',
        'transfer': '[data-action="manual"]',
        'taxonomy': '[data-tax-action="add-screen"]',
        'reports': '[data-rp-filter="city"]'
    }
    for section, work_selector in work_selectors.items():
        if section == 'reports':
            page.locator('#reports-mode').click()
        elif section != 'access':
            page.locator(f'#stepper a[href="#{section}"]').click()
        expect(page.locator(f'button[id^="lesson-trigger-{section}-"]').first).to_be_visible()
        expect(active).to_have_count(1)
        total = headers.count()
        assert total >= 3, f'{section} has only {total} lesson headers'
        first_id = headers.first.get_attribute('data-lesson-id')
        expect(active).to_have_attribute('data-lesson-id', first_id)
        expect_lesson_count(page, 0, total)
        expect(advance).to_have_count(1)

        # Jump using the keyboard. Opening a topic doesn't mark it as studied.
        last = headers.last
        last_id = last.get_attribute('data-lesson-id')
        last.focus()
        page.keyboard.press('Enter')
        expect(active).to_have_attribute('data-lesson-id', last_id)
        expect_lesson_count(page, 0, total)
        page.reload()
        expect(active).to_have_attribute('data-lesson-id', last_id)
        expect_lesson_count(page, 0, total)
        headers.first.click()
        for index in range(total):
            expect(active).to_have_count(1)
            expect(active).to_have_attribute('data-lesson-id', headers.nth(index).get_attribute('data-lesson-id'))
            expect_lesson_count(page, index, total)
            expect(advance).to_have_count(1)
            advance.click()

            # Both a visit to a different block and a reload retain the active topic.
            if index == 0 and section == 'access':
                page.locator('#stepper a[href="#transfer"]').click()
                expect_lesson_count(page, 0, headers.count())
                page.locator('#stepper a[href="#access"]').click()
                page.reload()
                expect_lesson_count(page, 1, total)
        expect(advance).to_have_count(0)
        expect(page.locator(work_selector).first).to_be_visible()
        if section != 'reports':
            expect(progress).to_have_attribute('aria-valuenow', '0')
        page.locator('[data-learning-mode="learn"]').click()
        expect_lesson_count(page, total, total)
        expect(headers.first).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), section

    # Changing modes must keep the form values and the course's independent count.
    page.locator('#setup-mode').click()
    open_work(page)
    page.get_by_role('checkbox', name='Amplitude').check()
    expect(progress).to_have_attribute('aria-valuenow', '1')
    page.locator('[data-learning-mode="learn"]').click()
    expect_lesson_count(page, headers.count(), headers.count())
    open_work(page)
    expect(page.get_by_role('checkbox', name='Amplitude')).to_be_checked()


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        for check in [
            drafts_and_skip_link, report_round_trip, onboarding_progress, responsive_journey,
            lessons_and_practice, learning_with_previous_draft
        ]:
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
    print('Analytics navigation, report handoff, drafts, learning journeys, onboarding progress and responsive layouts passed.')


if __name__ == '__main__':
    main()
