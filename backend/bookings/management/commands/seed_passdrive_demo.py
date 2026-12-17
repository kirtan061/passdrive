from datetime import date, time, timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from billing.models import PaymentRecord
from bookings.models import AssessmentEnquiry, LessonPackage
from instructors.models import InstructorProfile
from progress.models import LessonBooking, MockTestRecord, SkillEvaluation
from pupils.models import Notification, PupilProfile

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed realistic UK PassDrive pupils, instructors, bookings, skill evaluations, mock tests, billing & notifications.'

    def handle(self, *args, **options):
        admin_user, created = User.objects.get_or_create(
            username='admin_passdrive',
            defaults={
                'email': 'admin@passdrive.co.uk',
                'first_name': 'Oliver',
                'last_name': 'Bennett',
                'role': User.Role.ADMIN,
                'is_staff': True,
                'is_superuser': True,
                'phone': '020 3371 7755',
                'postcode': 'SW1A 1AA',
            },
        )
        if created:
            admin_user.set_password('PassDrive2026!')
            admin_user.save()

        # Instructors
        sarah_user, s_created = User.objects.get_or_create(
            username='sarah_adi',
            defaults={
                'email': 'sarah.morgan@passdrive.co.uk',
                'first_name': 'Sarah',
                'last_name': 'Morgan',
                'role': User.Role.INSTRUCTOR,
                'phone': '07700 900412',
                'postcode': 'CR0 2AB',
            },
        )
        if s_created:
            sarah_user.set_password('PassDrive2026!')
            sarah_user.save()

        sarah_profile, _ = InstructorProfile.objects.get_or_create(
            user=sarah_user,
            defaults={
                'dvsa_grade': InstructorProfile.Grade.GRADE_A,
                'adi_badge_number': 'ADI-482910',
                'transmission': InstructorProfile.Transmission.BOTH,
                'hourly_rate_gbp': Decimal('36.00'),
                'covered_postcodes': 'SW1A, CR0, KT1, SM1',
                'vehicle_model': 'Volkswagen Golf 2025 (Dual Control)',
                'rating': Decimal('4.96'),
                'bio': 'DVSA Grade A instructor specializing in Croydon & Morden practical test routes.',
            },
        )

        james_user, j_created = User.objects.get_or_create(
            username='james_adi',
            defaults={
                'email': 'james.thompson@passdrive.co.uk',
                'first_name': 'James',
                'last_name': 'Thompson',
                'role': User.Role.INSTRUCTOR,
                'phone': '07700 900882',
                'postcode': 'E14 5AB',
            },
        )
        if j_created:
            james_user.set_password('PassDrive2026!')
            james_user.save()

        james_profile, _ = InstructorProfile.objects.get_or_create(
            user=james_user,
            defaults={
                'dvsa_grade': InstructorProfile.Grade.GRADE_A,
                'adi_badge_number': 'ADI-591024',
                'transmission': InstructorProfile.Transmission.AUTOMATIC,
                'hourly_rate_gbp': Decimal('38.00'),
                'covered_postcodes': 'E14, E1, SE1, N1',
                'vehicle_model': 'Kia Niro EV (Dual Control Auto)',
                'rating': Decimal('4.91'),
                'bio': 'Canary Wharf & East London automatic EV tuition specialist.',
            },
        )

        # Pupils
        pupil1, p1_created = User.objects.get_or_create(
            username='amelia_pupil',
            defaults={
                'email': 'amelia.patel@passdrive.co.uk',
                'first_name': 'Amelia',
                'last_name': 'Patel',
                'role': User.Role.PUPIL,
                'phone': '07700 900123',
                'postcode': 'CR0 2AB',
            },
        )
        if p1_created:
            pupil1.set_password('PassDrive2026!')
            pupil1.save()

        PupilProfile.objects.get_or_create(
            user=pupil1,
            defaults={
                'transmission_preference': 'manual',
                'provisional_licence_no': 'PATEL905124AM9UK',
                'preferred_test_centre': 'Morden Test Centre',
                'target_test_date': date.today() + timedelta(days=28),
                'theory_passed': True,
            },
        )

        pupil2, p2_created = User.objects.get_or_create(
            username='liam_pupil',
            defaults={
                'email': 'liam.okafor@passdrive.co.uk',
                'first_name': 'Liam',
                'last_name': 'Okafor',
                'role': User.Role.PUPIL,
                'phone': '07700 900555',
                'postcode': 'E14 5AB',
            },
        )
        if p2_created:
            pupil2.set_password('PassDrive2026!')
            pupil2.save()

        PupilProfile.objects.get_or_create(
            user=pupil2,
            defaults={
                'transmission_preference': 'automatic',
                'preferred_test_centre': 'Goodmayes Test Centre',
                'target_test_date': date.today() + timedelta(days=45),
                'theory_passed': True,
            },
        )

        starter_pkg = LessonPackage.objects.filter(slug='starter-assessment').first()
        confidence_pkg = LessonPackage.objects.filter(slug='confidence-10-hour').first()

        # Lesson Bookings for Amelia (only seed if empty)
        if not LessonBooking.objects.filter(pupil=pupil1).exists():
            past_dates = [date.today() - timedelta(days=d) for d in (21, 18, 14, 11, 7, 4)]
            past_topics = [
                'Cockpit drill, moving off smoothly, and left/right junction turns.',
                'Multi-lane roundabouts & MSM (Mirror-Signal-Manoeuvre) routine.',
                'Parallel parking behind parked vehicles + blindspot checks.',
                'Dual carriageway merging at 50-70mph and safe following gaps.',
                'Emergency stop & bay reversing in busy car park.',
                'Full 40-minute sat-nav independent driving simulation around Morden.',
            ]
            for d, note in zip(past_dates, past_topics):
                LessonBooking.objects.create(
                    pupil=pupil1,
                    instructor=sarah_profile,
                    package=confidence_pkg or starter_pkg,
                    scheduled_date=d,
                    start_time=time(10, 0),
                    duration_hours=4,
                    pickup_postcode='CR0 2AB',
                    transmission='manual',
                    status=LessonBooking.Status.COMPLETED,
                    lesson_notes=note,
                )

            upcoming = LessonBooking.objects.create(
                pupil=pupil1,
                instructor=sarah_profile,
                package=confidence_pkg,
                scheduled_date=date.today() + timedelta(days=3),
                start_time=time(9, 30),
                duration_hours=2,
                pickup_postcode='CR0 2AB',
                transmission='manual',
                status=LessonBooking.Status.SCHEDULED,
                lesson_notes='Pre-test roundabout & sat-nav route polish.',
            )

            LessonBooking.objects.create(
                pupil=pupil2,
                instructor=james_profile,
                package=starter_pkg,
                scheduled_date=date.today() + timedelta(days=2),
                start_time=time(14, 0),
                duration_hours=2,
                pickup_postcode='E14 5AB',
                transmission='automatic',
                status=LessonBooking.Status.SCHEDULED,
                lesson_notes='EV automatic assessment in Canary Wharf.',
            )

            PaymentRecord.objects.create(
                pupil=pupil1,
                package=confidence_pkg,
                description='10-Hour Confidence Block (Manual)',
                amount_gbp=Decimal('360.00'),
                method=PaymentRecord.Method.CARD,
                status=PaymentRecord.Status.PAID,
                paid_at=timezone.now() - timedelta(days=20),
            )
            PaymentRecord.objects.create(
                pupil=pupil1,
                booking=upcoming,
                description=f'2h Pre-Test Mock Polish ({upcoming.reference})',
                amount_gbp=Decimal('72.00'),
                method=PaymentRecord.Method.CARD,
                status=PaymentRecord.Status.PENDING,
            )

        # Skill Evaluations
        if not SkillEvaluation.objects.filter(pupil=pupil1).exists():
            seed_skills = [
                (SkillEvaluation.Category.CONTROL, 'Clutch Control & Moving Off', 5, 'Consistent smooth bite-point on hill starts.'),
                (SkillEvaluation.Category.JUNCTIONS, 'Multi-Lane Roundabouts', 4, 'Strong lane discipline; check left mirror earlier exiting.'),
                (SkillEvaluation.Category.MANOEUVRES, 'Parallel & Bay Parking', 4, 'Accurate 3-point reference lines; keep pace slow.'),
                (SkillEvaluation.Category.ROADCRAFT, 'Hazard Anticipation & Speed', 5, 'Early braking on approach to pedestrian crossings.'),
                (SkillEvaluation.Category.INDEPENDENT, 'Sat-Nav Independent Driving', 3, 'Occasionally hesitates at unfamiliar spiral roundabouts.'),
            ]
            for cat, name, rating, note in seed_skills:
                SkillEvaluation.objects.create(
                    pupil=pupil1,
                    instructor=sarah_profile,
                    category=cat,
                    skill_name=name,
                    rating=rating,
                    notes=note,
                )

        # Mock Test Records
        if not MockTestRecord.objects.filter(pupil=pupil1).exists():
            MockTestRecord.objects.create(
                pupil=pupil1,
                instructor=sarah_profile,
                test_centre='Morden Test Centre',
                test_date=date.today() - timedelta(days=10),
                driving_faults=9,
                serious_faults=1,
                dangerous_faults=0,
                examiner_notes='1 serious for late mirror check changing lanes on A24; otherwise steady.',
            )
            MockTestRecord.objects.create(
                pupil=pupil1,
                instructor=sarah_profile,
                test_centre='Morden Test Centre',
                test_date=date.today() - timedelta(days=3),
                driving_faults=4,
                serious_faults=0,
                dangerous_faults=0,
                examiner_notes='Clean mock pass! Only 4 minor observation prompts across 40 mins.',
            )

        # Notifications
        if not Notification.objects.filter(user=pupil1).exists():
            Notification.objects.create(
                user=pupil1,
                title='AI Readiness Reached 88% (DVSA Test Ready)',
                message='Following your clean mock test (4 minor faults, 0 serious), your practical pass readiness is now 88%.',
                category=Notification.Category.PROGRESS,
            )
            Notification.objects.create(
                user=pupil1,
                title='Upcoming Lesson Confirmed',
                message='2h manual lesson with Sarah Morgan (Grade A) at CR0 2AB.',
                category=Notification.Category.BOOKING,
            )

        if not AssessmentEnquiry.objects.exists():
            AssessmentEnquiry.objects.create(
                full_name='Chloe Edwards',
                email='chloe.edwards@example.co.uk',
                phone='07700 900391',
                postcode='SW1A 1AA',
                transmission='manual',
                package=starter_pkg,
                preferred_slot=AssessmentEnquiry.PreferredSlot.WEEKEND,
                notes='Beginner pupil near Westminster.',
            )

        self.stdout.write(self.style.SUCCESS('Seeded PassDrive UK demo data successfully.'))
