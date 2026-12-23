from datetime import date, time, timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework import status
from rest_framework.test import APIClient

from billing.models import PaymentRecord
from bookings.models import LessonPackage
from instructors.models import InstructorProfile
from progress.models import LessonBooking, MockTestRecord, SkillEvaluation
from pupils.models import Notification

User = get_user_model()


class PassDriveFullPlatformTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            username='admin_test',
            email='admin@test.co.uk',
            password='Password123!',
            role='admin',
            is_staff=True,
        )
        self.inst_user = User.objects.create_user(
            username='inst_test',
            email='inst@test.co.uk',
            password='Password123!',
            first_name='Sarah',
            last_name='Morgan',
            role='instructor',
        )
        self.instructor = InstructorProfile.objects.create(
            user=self.inst_user,
            dvsa_grade='A',
            adi_badge_number='ADI-998811',
            transmission='both',
            hourly_rate_gbp=Decimal('36.00'),
        )
        self.package = LessonPackage.objects.first()

    def test_pupil_registration_booking_skill_mock_readiness_payment_and_admin_overview(self):
        # 1. Register pupil -> receives JWT + welcome notification
        reg_res = self.client.post(
            '/api/v1/auth/register/',
            {
                'username': 'new_pupil',
                'email': 'new_pupil@example.co.uk',
                'password': 'StrongPassword2026!',
                'first_name': 'Kirtan',
                'last_name': 'Kachhiya',
                'postcode': 'sw1a1aa',
                'transmission_preference': 'manual',
            },
            format='json',
        )
        self.assertEqual(reg_res.status_code, status.HTTP_201_CREATED)
        token = reg_res.json()['access']
        pupil_id = reg_res.json()['user']['id']

        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        self.assertEqual(Notification.objects.filter(user_id=pupil_id).count(), 1)

        # 2. Pupil books a lesson -> creates LessonBooking, pending PaymentRecord, notifications
        book_res = self.client.post(
            '/api/v1/bookings/',
            {
                'instructor': self.instructor.id,
                'package': self.package.id if self.package else None,
                'scheduled_date': str(date.today() + timedelta(days=2)),
                'start_time': '10:30:00',
                'duration_hours': 2,
                'pickup_postcode': 'sw1a 1aa',
                'transmission': 'manual',
            },
            format='json',
        )
        self.assertEqual(book_res.status_code, status.HTTP_201_CREATED)
        booking_id = book_res.json()['id']
        self.assertTrue(book_res.json()['reference'].startswith('BK-'))
        self.assertEqual(PaymentRecord.objects.filter(pupil_id=pupil_id).count(), 1)

        # 3. Pupil pays invoice -> status becomes paid + billing notification
        payment = PaymentRecord.objects.get(pupil_id=pupil_id)
        pay_res = self.client.post(f'/api/v1/billing/payments/{payment.id}/pay/', {'method': 'card'}, format='json')
        self.assertEqual(pay_res.status_code, status.HTTP_200_OK)
        self.assertEqual(pay_res.json()['status'], 'paid')

        # 4. Instructor marks lesson completed, evaluates skill & logs passing mock test
        self.client.force_authenticate(user=self.inst_user)
        comp_res = self.client.patch(
            f'/api/v1/bookings/{booking_id}/',
            {'status': 'completed', 'lesson_notes': 'Solid mirror work'},
            format='json',
        )
        self.assertEqual(comp_res.status_code, status.HTTP_200_OK)

        skill_res = self.client.post(
            '/api/v1/progress/skills/',
            {
                'pupil': pupil_id,
                'category': SkillEvaluation.Category.JUNCTIONS,
                'skill_name': 'Roundabout Positioning',
                'rating': 5,
                'notes': 'Independent standard.',
            },
            format='json',
        )
        self.assertEqual(skill_res.status_code, status.HTTP_201_CREATED)

        mock_res = self.client.post(
            '/api/v1/progress/mock-tests/',
            {
                'pupil': pupil_id,
                'test_centre': 'Morden Test Centre',
                'test_date': str(date.today()),
                'driving_faults': 3,
                'serious_faults': 0,
                'dangerous_faults': 0,
                'examiner_notes': 'Clean mock pass.',
            },
            format='json',
        )
        self.assertEqual(mock_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(mock_res.json()['passed'])

        # 5. Pupil checks AI practical test readiness prediction
        self.client.force_authenticate(user=None)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        ready_res = self.client.get('/api/v1/progress/readiness/')
        self.assertEqual(ready_res.status_code, status.HTTP_200_OK)
        rdata = ready_res.json()
        self.assertGreaterEqual(rdata['readiness_score'], 65)
        self.assertEqual(rdata['completed_hours'], 2)
        self.assertEqual(len(rdata['factor_breakdown']), 3)

        # 6. Admin overview reflects pupil, instructor, revenue, and bookings
        self.client.credentials()
        self.client.force_authenticate(user=self.admin)
        ov_res = self.client.get('/api/v1/admin/overview/')
        self.assertEqual(ov_res.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(ov_res.json()['total_pupils'], 1)
        self.assertGreaterEqual(float(ov_res.json()['paid_revenue_gbp']), 1.0)

    def test_readiness_uses_latest_skill_rating_and_returns_category_breakdown(self):
        self.client.force_authenticate(user=self.inst_user)
        # First evaluate a skill at grade 2 (weak), then re-evaluate the same skill at grade 5 (mastered).
        for rating, notes in [(2, 'Needs prompt on spiral lanes'), (5, 'Clean independent run')]:
            res = self.client.post(
                '/api/v1/progress/skills/',
                {
                    'pupil': self.inst_user.id,
                    'category': SkillEvaluation.Category.INDEPENDENT,
                    'skill_name': 'Sat-Nav Independent Driving',
                    'rating': rating,
                    'notes': notes,
                },
                format='json',
            )
            self.assertEqual(res.status_code, status.HTTP_201_CREATED)

        res = self.client.get(f'/api/v1/progress/readiness/?pupil_id={self.inst_user.id}')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        payload = res.json()
        self.assertEqual(payload['evaluated_skills_count'], 1)
        self.assertEqual(payload['avg_skill_rating'], 5.0)
        self.assertEqual(payload['weak_areas'], [])
        self.assertEqual(len(payload['category_breakdown']), len(SkillEvaluation.Category.values))

        by_cat = {item['category']: item for item in payload['category_breakdown']}
        self.assertEqual(by_cat[SkillEvaluation.Category.INDEPENDENT]['status'], 'mastered')
        self.assertEqual(by_cat[SkillEvaluation.Category.CONTROL]['status'], 'not-evaluated')
