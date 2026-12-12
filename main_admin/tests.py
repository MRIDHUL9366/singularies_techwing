from django.test import SimpleTestCase, TestCase
from django.urls import resolve, reverse

from . import views


class UrlResolutionTests(SimpleTestCase):
    """Verify main_admin URL patterns reverse and resolve to expected views."""

    def test_public_routes_reverse_and_resolve(self):
        routes = [
            ('main_admin:home_landing', '/', views.home_landing),
            ('main_admin:company', '/company/', views.company),
            ('main_admin:about', '/about/', views.company),
            ('main_admin:innovation', '/innovation/', views.innovation),
            ('main_admin:work_with_us', '/work-with-us/', views.work_with_us),
            ('main_admin:connect', '/connect/', views.connect),
        ]

        for name, expected_path, expected_view in routes:
            with self.subTest(route=name):
                url = reverse(name)
                self.assertEqual(url, expected_path)
                self.assertIs(resolve(url).func, expected_view)


class PageViewTemplateTests(TestCase):
    """Verify public views return HTTP 200 and render their expected templates."""

    def test_page_views_status_template_and_context(self):
        pages = [
            ('main_admin:home_landing', 'main_page_mridhul.html', 'home'),
            ('main_admin:company', 'company.html', 'company'),
            ('main_admin:about', 'company.html', 'company'),
            ('main_admin:innovation', 'innovation.html', 'innovation'),
            ('main_admin:work_with_us', 'work_with_us.html', 'work_with_us'),
            ('main_admin:connect', 'connect.html', 'connect'),
        ]

        for name, template_name, expected_active_page in pages:
            with self.subTest(page=name):
                response = self.client.get(reverse(name))
                self.assertEqual(response.status_code, 200)
                self.assertTemplateUsed(response, template_name)
                self.assertEqual(response.context['active_page'], expected_active_page)

    def test_unknown_route_returns_404(self):
        response = self.client.get('/this-page-does-not-exist/')

        self.assertEqual(response.status_code, 404)
