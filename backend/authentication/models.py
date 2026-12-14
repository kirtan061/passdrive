from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Custom PassDrive user stored in the shared core_users table."""

    class Role(models.TextChoices):
        PUPIL = 'pupil', 'Pupil'
        INSTRUCTOR = 'instructor', 'Instructor'
        STAFF = 'staff', 'Staff'
        ADMIN = 'admin', 'Admin'

    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.PUPIL)
    phone = models.CharField(max_length=25, blank=True)
    postcode = models.CharField(max_length=12, blank=True)

    class Meta:
        db_table = 'core_users'
        verbose_name = 'User'
        verbose_name_plural = 'Users'

    def __str__(self):
        return f'{self.username} ({self.role})'
