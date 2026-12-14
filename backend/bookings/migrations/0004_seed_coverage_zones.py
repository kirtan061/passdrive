from django.db import migrations

INITIAL_ZONES = [
    # Greater London
    ('SW', 'Greater London (South West)', 'Morden, Tolworth & Isleworth', 18, 2, 1),
    ('SE', 'Greater London (South East)', 'Hither Green, Bromley & Sidcup', 15, 2, 2),
    ('W', 'Greater London (West)', 'Isleworth, Greenford & Southall', 12, 3, 3),
    ('WC', 'Central London (West Central)', 'Hendon, Mill Hill & Goodmayes', 10, 3, 4),
    ('EC', 'Central London (East Central)', 'Goodmayes, Barking & Chingford', 10, 3, 5),
    ('E', 'Greater London (East)', 'Goodmayes, Wanstead & Chingford', 16, 2, 6),
    ('N', 'Greater London (North)', 'Wood Green, Hendon & Barnet', 14, 2, 7),
    ('NW', 'Greater London (North West)', 'Hendon, Mill Hill & Pinner', 13, 3, 8),
    # Surrey & Kent Borders
    ('CR', 'Surrey & Kent Borders', 'Croydon, Mitcham & West Wickham', 11, 2, 9),
    ('SM', 'Surrey & Kent Borders', 'Morden, Sutton & Tolworth', 9, 3, 10),
    ('KT', 'Surrey & Kent Borders', 'Tolworth, Chertsey & Morden', 10, 3, 11),
    ('TW', 'Surrey & West London', 'Isleworth, Ashford & Chertsey', 11, 2, 12),
    ('BR', 'Kent Borders', 'Bromley, West Wickham & Sidcup', 10, 3, 13),
    ('DA', 'Kent Borders', 'Sidcup, Erith & Belvedere', 8, 3, 14),
    # Outer London
    ('HA', 'Outer London (North West)', 'Pinner, Hendon & Greenford', 9, 3, 15),
    ('UB', 'Outer London (West)', 'Southall, Hayes & Yeadon', 9, 3, 16),
    ('IG', 'Outer London (North East)', 'Goodmayes, Hornchurch & Chingford', 10, 2, 17),
    ('RM', 'Outer London (East)', 'Hornchurch, Barking & Brentwood', 8, 3, 18),
    ('EN', 'Outer London (North)', 'Enfield, Barnet & Chingford', 9, 3, 19),
]


def seed_coverage_zones(apps, schema_editor):
    CoverageZone = apps.get_model('bookings', 'CoverageZone')
    for prefix, area_name, test_centres, instructors, next_days, order in INITIAL_ZONES:
        CoverageZone.objects.update_or_create(
            prefix=prefix,
            defaults={
                'area_name': area_name,
                'test_centres': test_centres,
                'active_instructors': instructors,
                'manual_available': True,
                'automatic_available': True,
                'next_available_days': next_days,
                'is_active': True,
                'display_order': order,
            },
        )


def unseed_coverage_zones(apps, schema_editor):
    CoverageZone = apps.get_model('bookings', 'CoverageZone')
    CoverageZone.objects.filter(prefix__in=[row[0] for row in INITIAL_ZONES]).delete()


class Migration(migrations.Migration):
    dependencies = [
        ('bookings', '0003_coveragezone_assessmentenquiry'),
    ]

    operations = [
        migrations.RunPython(seed_coverage_zones, unseed_coverage_zones),
    ]
