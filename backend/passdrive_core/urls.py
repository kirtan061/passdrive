from django.contrib import admin
from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from bookings.views import (
    PublicAssessmentEnquiryCreateView,
    PublicPackageListView,
    PublicPostcodeCheckView,
    StaffAssessmentEnquiryListView,
)
from passdrive_core.views import health_check

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/health/', health_check, name='api-health'),
    path('api/v1/auth/token/', TokenObtainPairView.as_view(), name='token-obtain-pair'),
    path('api/v1/auth/token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('api/v1/public/packages/', PublicPackageListView.as_view(), name='public-packages'),
    path('api/v1/public/postcode-check/', PublicPostcodeCheckView.as_view(), name='public-postcode-check'),
    path('api/v1/public/enquiries/', PublicAssessmentEnquiryCreateView.as_view(), name='public-enquiries'),
    path('api/v1/staff/enquiries/', StaffAssessmentEnquiryListView.as_view(), name='staff-enquiries'),
]
