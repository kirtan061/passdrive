from django.db.models import Sum

from .models import LessonBooking, MockTestRecord, SkillEvaluation


def predict_test_readiness(pupil_user) -> dict:
    """
    AI-style weighted analytical model predicting DVSA practical driving test readiness.

    Combines 3 DVSA evidence streams:
      1. Practiced Hours vs 35h guided tuition benchmark (25 points max)
      2. Syllabus Competency Mastery across evaluated driving skills (40 points max)
      3. Recent Mock Test Performance vs DVSA <=15 minors & 0 serious/dangerous rule (35 points max)
    """
    completed_hours = (
        LessonBooking.objects.filter(
            pupil=pupil_user,
            status=LessonBooking.Status.COMPLETED,
        ).aggregate(total=Sum('duration_hours'))['total']
        or 0
    )
    scheduled_hours = (
        LessonBooking.objects.filter(
            pupil=pupil_user,
            status=LessonBooking.Status.SCHEDULED,
        ).aggregate(total=Sum('duration_hours'))['total']
        or 0
    )

    skills_qs = SkillEvaluation.objects.filter(pupil=pupil_user)
    latest_by_skill = {}
    for ev in skills_qs.order_by('-evaluated_at', '-id'):
        if ev.skill_name not in latest_by_skill:
            latest_by_skill[ev.skill_name] = ev

    latest_values = list(latest_by_skill.values())
    avg_rating = (
        sum(ev.rating for ev in latest_values) / len(latest_values)
        if latest_values
        else 0.0
    )

    weak_areas = [
        {
            'skill': ev.skill_name,
            'category': ev.category,
            'rating': ev.rating,
            'notes': ev.notes or 'Practice more with instructor.',
        }
        for ev in latest_values
        if ev.rating <= 3
    ]

    category_breakdown = []
    for category_value in SkillEvaluation.Category.values:
        matching = [ev for ev in latest_values if ev.category == category_value]
        cat_avg = round(sum(ev.rating for ev in matching) / len(matching), 2) if matching else 0.0
        category_breakdown.append(
            {
                'category': category_value,
                'evaluated_skills': len(matching),
                'avg_rating': cat_avg,
                'mastery_pct': int(round((cat_avg / 5.0) * 100)),
                'status': (
                    'not-evaluated'
                    if not matching
                    else 'mastered'
                    if cat_avg >= 4.0
                    else 'improving'
                ),
            }
        )

    # 1. Practice Hours factor (max 25)
    hours_ratio = min(1.0, completed_hours / 30.0) if completed_hours > 0 else 0.0
    hours_score = round(hours_ratio * 25.0, 1)

    # 2. Competency Mastery factor (max 40)
    skill_score = round(((avg_rating - 1.0) / 4.0) * 40.0, 1) if avg_rating >= 1.0 else 0.0
    skill_score = max(0.0, min(40.0, skill_score))

    # 3. Mock Test Readiness factor (max 35)
    latest_mock = MockTestRecord.objects.filter(pupil=pupil_user).first()
    if latest_mock:
        if latest_mock.serious_faults == 0 and latest_mock.dangerous_faults == 0:
            minor_penalty = min(22.0, latest_mock.driving_faults * 1.1)
            mock_score = max(12.0, round(35.0 - minor_penalty, 1))
        else:
            mock_score = max(
                4.0,
                round(16.0 - latest_mock.serious_faults * 5 - latest_mock.dangerous_faults * 8, 1),
            )
    else:
        mock_score = 0.0

    readiness_score = int(round(min(100.0, max(0.0, hours_score + skill_score + mock_score))))

    if readiness_score >= 82:
        status_band = 'DVSA Test Ready'
        pass_probability = min(96, 78 + (readiness_score - 82))
        recommendation = 'You are performing at DVSA test standard. Focus on calm mirror-signal checks and book your practical slot.'
    elif readiness_score >= 64:
        status_band = 'Approaching Test Standard'
        pass_probability = 56 + (readiness_score - 64)
        recommendation = 'Strong progress. Target remaining Grade <=3 syllabus manoeuvres and run one full 40-minute mock test.'
    elif readiness_score >= 38:
        status_band = 'Building Consistency'
        pass_probability = 30 + (readiness_score - 38)
        recommendation = 'Keep building independent junction and roundabout confidence before scheduling your practical test.'
    else:
        status_band = 'Foundation Phase'
        pass_probability = max(12, readiness_score)
        recommendation = 'Complete core dual-control hours and log instructor skill evaluations to calibrate your readiness model.'

    recommended_extra_hours = max(0, int(round((85 - readiness_score) / 4)))

    return {
        'readiness_score': readiness_score,
        'pass_probability': int(pass_probability),
        'status_band': status_band,
        'completed_hours': int(completed_hours),
        'scheduled_hours': int(scheduled_hours),
        'avg_skill_rating': round(avg_rating, 2),
        'evaluated_skills_count': len(latest_by_skill),
        'recommended_extra_hours': recommended_extra_hours,
        'weak_areas': weak_areas[:4],
        'category_breakdown': category_breakdown,
        'latest_mock': (
            {
                'test_centre': latest_mock.test_centre,
                'test_date': str(latest_mock.test_date),
                'driving_faults': latest_mock.driving_faults,
                'serious_faults': latest_mock.serious_faults,
                'dangerous_faults': latest_mock.dangerous_faults,
                'passed': latest_mock.passed,
            }
            if latest_mock
            else None
        ),
        'factor_breakdown': [
            {'label': 'Practical Lesson Hours', 'score': hours_score, 'max': 25},
            {'label': 'DVSA Syllabus Mastery', 'score': skill_score, 'max': 40},
            {'label': 'Mock Test Fault Score', 'score': mock_score, 'max': 35},
        ],
        'ai_recommendation': recommendation,
    }
