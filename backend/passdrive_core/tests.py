from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework import status
from rest_framework.test import APIClient


class CoreBackendSmokeTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_core_users_table_name(self):
        User = get_user_model()
        self.assertEqual(User._meta.db_table, 'core_users')

    def test_health_endpoint_returns_ok(self):
        response = self.client.get('/api/health/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.json()['status'], 'ok')
        self.assertEqual(response.json()['database'], 'ok')

    def test_public_packages_endpoint_returns_seeded_packages(self):
        response = self.client.get('/api/v1/public/packages/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(len(data), 3)
        self.assertEqual(data[0]['slug'], 'starter-assessment')

        auto_response = self.client.get('/api/v1/public/packages/?transmission=automatic')
        self.assertEqual(auto_response.status_code, status.HTTP_200_OK)
        auto_data = auto_response.json()
        self.assertEqual(len(auto_data), 1)
        self.assertEqual(auto_data[0]['transmission'], 'automatic')

    def test_jwt_token_endpoint_accepts_registered_user(self):
        User = get_user_model()
        User.objects.create_user(
            username='pupil1',
            email='pupil1@passdrive.co.uk',
            password='StrongTestPassword123!',
            role='pupil',
        )
        response = self.client.post(
            '/api/v1/auth/token/',
            {'username': 'pupil1', 'password': 'StrongTestPassword123!'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.json())
        self.assertIn('refresh', response.json())

        email_res = self.client.post(
            '/api/v1/auth/token/',
            {'username': 'pupil1@passdrive.co.uk', 'password': 'StrongTestPassword123!'},
            format='json',
        )
        self.assertEqual(email_res.status_code, status.HTTP_200_OK)
        self.assertIn('access', email_res.json())
