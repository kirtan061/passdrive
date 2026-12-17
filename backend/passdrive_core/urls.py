from django.contrib import admin
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from authentication.views import FlexibleTokenObtainPairView, MeView, RegisterPupilView
from billing.views import AdminOverviewView, PaymentListCreateView, PaymentMarkPaidView
from bookings.views import (
    AdminPackageDetailView,
    AdminPackageListCreateView,
    PublicAssessmentEnquiryCreateView,
    PublicPackageListView,
    PublicPostcodeCheckView,
    StaffAssessmentEnquiryListView,
    StaffEnquiryStatusUpdateView,
)
from instructors.views import InstructorDetailView, InstructorListCreateView
from passdrive_core.views import health_check
from progress.views import (
    LessonBookingDetailView,
    LessonBookingListCreateView,
    MockTestListCreateView,
    PracticalReadinessPredictionView,
    SkillEvaluationListCreateView,
)
from pupils.views import (
    NotificationListView,
    NotificationMarkReadView,
    PupilListView,
    PupilMeView,
)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/health/', health_check, name='api-health'),
    # Auth & Identity
    path('api/v1/auth/register/', RegisterPupilView.as_view(), name='auth-register'),
    path('api/v1/auth/token/', FlexibleTokenObtainPairView.as_view(), name='token-obtain-pair'),
    path('api/v1/auth/token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('api/v1/auth/me/', MeView.as_view(), name='auth-me'),
    # Public Acquisition
    path('api/v1/public/packages/', PublicPackageListView.as_view(), name='public-packages'),
    path('api/v1/public/postcode-check/', PublicPostcodeCheckView.as_view(), name='public-postcode-check'),
    path('api/v1/public/enquiries/', PublicAssessmentEnquiryCreateView.as_view(), name='public-enquiries'),
    # Pupils, Instructors & Notifications
    path('api/v1/pupils/me/', PupilMeView.as_view(), name='pupil-me'),
    path('api/v1/pupils/', PupilListView.as_view(), name='pupil-list'),
    path('api/v1/instructors/', InstructorListCreateView.as_view(), name='instructor-list'),
    path('api/v1/instructors/<int:pk>/', InstructorDetailView.as_view(), name='instructor-detail'),
    path('api/v1/notifications/', NotificationListView.as_view(), name='notification-list'),
    path('api/v1/notifications/<int:pk>/read/', NotificationMarkReadView.as_view(), name='notification-read'),
    # Bookings, Skills, Mock Tests & AI Readiness
    path('api/v1/bookings/', LessonBookingListCreateView.as_view(), name='booking-list'),
    path('api/v1/bookings/<int:pk>/', LessonBookingDetailView.as_view(), name='booking-detail'),
    path('api/v1/progress/skills/', SkillEvaluationListCreateView.as_view(), name='skill-list'),
    path('api/v1/progress/mock-tests/', MockTestListCreateView.as_view(), name='mock-test-list'),
    path('api/v1/progress/readiness/', PracticalReadinessPredictionView.as_view(), name='readiness-prediction'),
    # Billing & Payments
    path('api/v1/billing/payments/', PaymentListCreateView.as_view(), name='payment-list'),
    path('api/v1/billing/payments/<int:pk>/pay/', PaymentMarkPaidView.as_view(), name='payment-pay'),
    # Staff & Admin Operations
    path('api/v1/staff/enquiries/', StaffAssessmentEnquiryListView.as_view(), name='staff-enquiries'),
    path('api/v1/staff/enquiries/<int:pk>/', StaffEnquiryStatusUpdateView.as_view(), name='staff-enquiry-detail'),
    path('api/v1/admin/overview/', AdminOverviewView.as_view(), name='admin-overview'),
    path('api/v1/admin/packages/', AdminPackageListCreateView.as_view(), name='admin-packages'),
    path('api/v1/admin/packages/<int:pk>/', AdminPackageDetailView.as_view(), name='admin-package-detail'),
]
