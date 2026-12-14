from django.db import migrations


def seed_packages(apps, schema_editor):
    LessonPackage = apps.get_model('bookings', 'LessonPackage')
    packages = [
        {
            'slug': 'starter-assessment',
            'name': 'Starter Assessment',
            'transmission': 'manual',
            'hours': 2,
            'price_gbp': '72.00',
            'hourly_rate_gbp': '36.00',
            'badge': 'New Learner Offer',
            'summary': 'Ideal 2-hour introductory evaluation with a DVSA Grade A/B instructor.',
            'highlights': [
                'Door-to-door pickup & drop-off',
                'Personalised pass-plan roadmap',
                'Manual or automatic dual-control car',
            ],
            'is_featured': True,
            'is_active': True,
            'display_order': 1,
        },
        {
            'slug': 'confidence-10-hour',
            'name': '10-Hour Confidence Block',
            'transmission': 'automatic',
            'hours': 10,
            'price_gbp': '350.00',
            'hourly_rate_gbp': '35.00',
            'badge': 'Most Popular',
            'summary': 'Build smooth city control, roundabout judgement, and manoeuvre precision.',
            'highlights': [
                'Save £30 vs pay-as-you-go rate',
                'Free digital pupil progress log',
                'Priority evening & weekend slots',
            ],
            'is_featured': True,
            'is_active': True,
            'display_order': 2,
        },
        {
            'slug': 'fast-track-20-hour',
            'name': '20-Hour Fast-Track Intensive',
            'transmission': 'manual',
            'hours': 20,
            'price_gbp': '660.00',
            'hourly_rate_gbp': '33.00',
            'badge': 'Best Value',
            'summary': 'Accelerated test-ready tuition with mock exam simulation on local routes.',
            'highlights': [
                'Full 40-min DVSA mock test included',
                'Test-day car & instructor support',
                '92% first-time pass methodology',
            ],
            'is_featured': True,
            'is_active': True,
            'display_order': 3,
        },
    ]
    for pkg in packages:
        LessonPackage.objects.update_or_create(slug=pkg['slug'], defaults=pkg)


def unseed_packages(apps, schema_editor):
    LessonPackage = apps.get_model('bookings', 'LessonPackage')
    LessonPackage.objects.filter(
        slug__in=['starter-assessment', 'confidence-10-hour', 'fast-track-20-hour']
    ).delete()


class Migration(migrations.Migration):
    dependencies = [
        ('bookings', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(seed_packages, unseed_packages),
    ]
