from django.test import TestCase


class HomeLandingPageTests(TestCase):
    def test_home_page_renders_landing_template(self):
        response = self.client.get('/')

        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, 'main_admin/home_landing.html')
        self.assertContains(response, 'Welcome to Singularis Tech Wing')
