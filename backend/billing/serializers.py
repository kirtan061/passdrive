from rest_framework import serializers

from .models import PaymentRecord


class PaymentRecordSerializer(serializers.ModelSerializer):
    pupil_name = serializers.SerializerMethodField()
    booking_reference = serializers.CharField(source='booking.reference', read_only=True, default=None)

    class Meta:
        model = PaymentRecord
        fields = (
            'id',
            'invoice_number',
            'pupil',
            'pupil_name',
            'booking',
            'booking_reference',
            'package',
            'description',
            'amount_gbp',
            'method',
            'status',
            'paid_at',
            'created_at',
        )
        read_only_fields = ('id', 'invoice_number', 'pupil', 'pupil_name', 'booking_reference', 'paid_at', 'created_at')

    def get_pupil_name(self, obj):
        return obj.pupil.get_full_name() or obj.pupil.username
