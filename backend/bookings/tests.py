from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework import status
from rest_framework.test import APIClient

from .models import (
    AssessmentEnquiry,
    CoverageZone,
    LessonPackage,
    extract_postcode_area,
    normalize_uk_postcode,
)


class PostcodeHelperTests(TestCase):
    def test_normalize_uk_postcode_formats_full_and_outward_codes(self):
        self.assertEqual(normalize_uk_postcode(' sw1a1aa '), 'SW1A 1AA')
        self.assertEqual(normalize_uk_postcode('cr0 2ab'), 'CR0 2AB')
        self.assertEqual(normalize_uk_postcode('e14'), 'E14')
        self.assertEqual(normalize_uk_postcode(''), '')

    def test_extract_postcode_area_distinguishes_single_and_double_letter_prefixes(self):
        self.assertEqual(extract_postcode_area('E14 5AB'), ('E14', 'E'))
        self.assertEqual(extract_postcode_area('EN1 1AA'), ('EN1', 'EN'))
        self.assertEqual(extract_postcode_area('SW1A 1AA'), ('SW1A', 'SW'))

    def test_coverage_zone_match_avoids_prefix_collision_between_e_and_en(self):
        e_zone = CoverageZone.match_postcode('E14 5AB')
        en_zone = CoverageZone.match_postcode('EN1 1AA')
        self.assertIsNotNone(e_zone)
        self.assertIsNotNone(en_zone)
        self.assertEqual(e_zone.prefix, 'E')
        self.assertEqual(en_zone.prefix, 'EN')

    def test_coverage_zone_prefers_specific_outward_code_over_area_letters(self):
        specific = CoverageZone.objects.create(
            prefix='SW1A',
            area_name='Westminster Priority Hub',
            test_centres='Morden & Hendon',
            active_instructors=22,
            next_available_days=1,
            display_order=0,
        )
        matched = CoverageZone.match_postcode('SW1A 1AA')
        self.assertEqual(matched, specific)


class PublicPostcodeCheckAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_valid_london_postcode_returns_core_zone_coverage(self):
        response = self.client.get('/api/v1/public/postcode-check/?postcode=sw1a1aa')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertTrue(data['valid'])
        self.assertTrue(data['covered'])
        self.assertEqual(data['postcode'], 'SW1A 1AA')
        self.assertEqual(data['zone_type'], 'core')
        self.assertGreater(data['instructors'], 0)
        self.assertTrue(data['manual_available'])
        self.assertTrue(data['automatic_available'])

    def test_valid_non_london_postcode_returns_regional_network_coverage(self):
        response = self.client.get('/api/v1/public/postcode-check/?postcode=M1%201AE')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertTrue(data['valid'])
        self.assertEqual(data['postcode'], 'M1 1AE')
        self.assertEqual(data['zone_type'], 'regional')
        self.assertEqual(data['area'], 'UK Regional Network')

    def test_invalid_or_missing_postcode_returns_400(self):
        for bad_query in ('', '?postcode=INVALID', '?postcode=12345'):
            response = self.client.get(f'/api/v1/public/postcode-check/{bad_query}')
            self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
            self.assertFalse(response.json()['valid'])


class AssessmentEnquiryAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        User = get_user_model()
        self.pupil = User.objects.create_user(
            username='pupil_user',
            email='pupil@passdrive.co.uk',
            password='PupilPassword123!',
            role='pupil',
        )
        self.staff = User.objects.create_user(
            username='staff_user',
            email='staff@passdrive.co.uk',
            password='StaffPassword123!',
            role='staff',
        )

    def test_public_enquiry_creation_normalizes_postcode_and_links_package(self):
        payload = {
            'full_name': 'Amelia Patel',
            'email': 'amelia.patel@example.co.uk',
            'phone': '07700 900123',
            'postcode': 'cr02ab',
            'transmission': 'automatic',
            'package_slug': 'confidence-10-hour',
            'preferred_slot': 'weekend',
            'notes': 'Looking for Saturday morning pickups.',
        }
        response = self.client.post('/api/v1/public/enquiries/', payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        data = response.json()
        self.assertTrue(data['reference'].startswith('PD-'))
        self.assertEqual(data['postcode'], 'CR0 2AB')
        self.assertEqual(data['package_slug'], 'confidence-10-hour')
        self.assertEqual(data['package_name'], '10-Hour Confidence Block')
        self.assertEqual(data['status'], 'new')
        self.assertEqual(AssessmentEnquiry.objects.count(), 1)

    def test_public_enquiry_rejects_inactive_package_invalid_postcode_and_short_phone(self):
        LessonPackage.objects.create(
            slug='archived-package',
            name='Archived Package',
            transmission='manual',
            hours=5,
            price_gbp='170.00',
            hourly_rate_gbp='34.00',
            summary='Inactive package',
            is_active=False,
        )
        response = self.client.post(
            '/api/v1/public/enquiries/',
            {
                'full_name': 'A',
                'email': 'not-an-email',
                'phone': '123',
                'postcode': 'BAD999',
                'transmission': 'manual',
                'package_slug': 'archived-package',
            },
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        errors = response.json()
        self.assertIn('full_name', errors)
        self.assertIn('email', errors)
        self.assertIn('phone', errors)
        self.assertIn('postcode', errors)
        self.assertIn('package_slug', errors)

    def test_staff_enquiries_endpoint_enforces_role_permissions(self):
        AssessmentEnquiry.objects.create(
            full_name='Liam Chen',
            email='liam@example.co.uk',
            phone='07700900456',
            postcode='SW1A 1AA',
            transmission='manual',
        )

        # Unauthenticated -> 401
        unauth_res = self.client.get('/api/v1/staff/enquiries/')
        self.assertEqual(unauth_res.status_code, status.HTTP_401_UNAUTHORIZED)

        # Pupil role -> 403
        self.client.force_authenticate(user=self.pupil)
        pupil_res = self.client.get('/api/v1/staff/enquiries/')
        self.assertEqual(pupil_res.status_code, status.HTTP_403_FORBIDDEN)

        # Staff role -> 200
        self.client.force_authenticate(user=self.staff)
        staff_res = self.client.get('/api/v1/staff/enquiries/?status=new')
        self.assertEqual(staff_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(staff_res.json()), 1)
        self.assertEqual(staff_res.json()[0]['full_name'], 'Liam Chen')
