from rest_framework import serializers

from .models import Notification, PupilProfile


class PupilProfileSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(source='user.id', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)
    full_name = serializers.SerializerMethodField()
    email = serializers.EmailField(source='user.email', read_only=True)
    phone = serializers.CharField(source='user.phone', read_only=True)
    postcode = serializers.CharField(source='user.postcode', read_only=True)

    class Meta:
        model = PupilProfile
        fields = (
            'id',
            'user_id',
            'username',
            'full_name',
            'email',
            'phone',
            'postcode',
            'transmission_preference',
            'provisional_licence_no',
            'preferred_test_centre',
            'target_test_date',
            'theory_passed',
            'notes',
            'created_at',
        )
        read_only_fields = ('id', 'user_id', 'username', 'created_at')

    def get_full_name(self, obj):
        return obj.user.get_full_name() or obj.user.username


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ('id', 'title', 'message', 'category', 'is_read', 'created_at')
        read_only_fields = ('id', 'title', 'message', 'category', 'created_at')
