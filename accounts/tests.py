from django.conf import settings
from django.test import TestCase
from django.urls import reverse

from .models import User


class AccountsTests(TestCase):
    def test_session_expire_at_browser_close(self):
        self.assertTrue(settings.SESSION_EXPIRE_AT_BROWSER_CLOSE)

    def test_signup_user_and_role_redirect(self):
        resp = self.client.post(reverse('accounts:signup'), {
            'username': 'Chef_Alice',
            'email': 'Alice@Example.com',
            'password1': 'R3cipeFinder99',
            'password2': 'R3cipeFinder99',
            'role': 'user',
            'terms': 'on',
        })
        self.assertRedirects(resp, reverse('accounts:login'))
        user = User.objects.get(username='Chef_Alice')
        self.assertEqual(user.email, 'alice@example.com')
        self.assertEqual(user.role, 'user')
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)

        login_resp = self.client.post(reverse('accounts:login'), {
            'username': 'Chef_Alice',
            'password': 'R3cipeFinder99',
        })
        self.assertRedirects(login_resp, reverse('recipes:browse'))

    def test_signup_admin_and_redirect(self):
        resp = self.client.post(reverse('accounts:signup'), {
            'username': 'Admin_Bob',
            'email': 'bob@example.com',
            'password1': 'R3cipeFinder99',
            'password2': 'R3cipeFinder99',
            'role': 'admin',
            'terms': 'on',
        })
        self.assertRedirects(resp, reverse('accounts:login'))
        user = User.objects.get(username='Admin_Bob')
        self.assertEqual(user.role, 'admin')
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)

        login_resp = self.client.post(reverse('accounts:login'), {
            'username': 'Admin_Bob',
            'password': 'R3cipeFinder99',
        })
        self.assertRedirects(login_resp, reverse('recipes:admin_list'))

    def test_signup_rejects_case_insensitive_duplicates_and_weak_passwords(self):
        User.objects.create_user(
            username='ExistingUser',
            email='taken@example.com',
            password='Password123',
            role='user',
        )
        resp = self.client.post(reverse('accounts:signup'), {
            'username': 'existinguser',
            'email': 'TAKEN@EXAMPLE.COM',
            'password1': 'weakpass',
            'password2': 'weakpass',
            'role': 'user',
            'terms': 'on',
        })
        self.assertEqual(resp.status_code, 200)
        form = resp.context['form']
        self.assertIn('username', form.errors)
        self.assertIn('email', form.errors)
        self.assertIn('password1', form.errors)

        mismatch_resp = self.client.post(reverse('accounts:signup'), {
            'username': 'FreshUser',
            'email': 'fresh@example.com',
            'password1': 'R3cipeFinder99',
            'password2': 'Different99',
            'role': 'user',
            'terms': 'on',
        })
        self.assertEqual(mismatch_resp.status_code, 200)
        self.assertIn('password2', mismatch_resp.context['form'].errors)

    def test_invalid_login_generic_error(self):
        User.objects.create_user(
            username='user1',
            email='user1@example.com',
            password='Password123',
            role='user',
        )
        resp = self.client.post(reverse('accounts:login'), {
            'username': 'user1',
            'password': 'WrongPassword',
        })
        self.assertEqual(resp.status_code, 200)
        self.assertContains(resp, 'Invalid username or password.')

    def test_authenticated_user_cannot_visit_login_or_signup(self):
        user = User.objects.create_user(
            username='user2',
            email='user2@example.com',
            password='Password123',
            role='user',
        )
        self.client.force_login(user)
        self.assertRedirects(self.client.get(reverse('accounts:login')), reverse('recipes:browse'))
        self.assertRedirects(self.client.get(reverse('accounts:signup')), reverse('recipes:browse'))

    def test_logout_requires_post(self):
        user = User.objects.create_user(
            username='user3',
            email='user3@example.com',
            password='Password123',
            role='user',
        )
        self.client.force_login(user)
        get_resp = self.client.get(reverse('accounts:logout'))
        self.assertEqual(get_resp.status_code, 405)

        post_resp = self.client.post(reverse('accounts:logout'))
        self.assertRedirects(post_resp, reverse('accounts:login'))

    def test_uniqueness_json_endpoints(self):
        User.objects.create_user(
            username='UniqueCheck',
            email='check@example.com',
            password='Password123',
            role='user',
        )
        u_taken = self.client.get(reverse('accounts:check_username'), {'username': 'uniquecheck'})
        self.assertJSONEqual(u_taken.content, {'taken': True})
        u_free = self.client.get(reverse('accounts:check_username'), {'username': 'someoneelse'})
        self.assertJSONEqual(u_free.content, {'taken': False})

        e_taken = self.client.get(reverse('accounts:check_email'), {'email': 'CHECK@EXAMPLE.COM'})
        self.assertJSONEqual(e_taken.content, {'taken': True})
        e_free = self.client.get(reverse('accounts:check_email'), {'email': 'free@example.com'})
        self.assertJSONEqual(e_free.content, {'taken': False})
