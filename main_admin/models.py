import os
import uuid

from django.conf import settings
from django.core.files.storage import FileSystemStorage
from django.db import models

# Store resumes outside static/ and outside any HTTP-served MEDIA_URL directory.
PRIVATE_CV_STORAGE = FileSystemStorage(
    location=settings.BASE_DIR / 'private_uploads',
)


def cv_upload_path(instance, filename):
    """Generate a non-guessable storage key preserving only the validated extension."""
    ext = os.path.splitext(filename or '')[1].lower()
    if ext not in ('.pdf', '.doc', '.docx'):
        ext = '.bin'
    return f'cvs/{uuid.uuid4().hex}{ext}'


class CareerApplication(models.Model):
    """Stores candidate applications submitted via the Work With Us page."""

    full_name = models.CharField(max_length=150)
    email = models.EmailField(max_length=254)
    phone = models.CharField(max_length=32)

    why_singularis = models.TextField(max_length=1000, default='')
    why_good_fit = models.TextField(max_length=1000, default='')

    # Optional legacy/extended fields retained for compatibility
    current_location = models.CharField(max_length=150, blank=True, default='')
    linkedin_url = models.URLField(max_length=300, blank=True)
    portfolio_url = models.URLField(max_length=300, blank=True)
    position = models.CharField(max_length=150, blank=True, default='General Application')
    years_of_experience = models.DecimalField(max_digits=4, decimal_places=1, null=True, blank=True)
    current_company = models.CharField(max_length=150, blank=True)
    current_job_title = models.CharField(max_length=150, blank=True)
    technical_skills = models.CharField(max_length=500, blank=True, default='')
    introduction = models.TextField(max_length=3000, blank=True, default='')

    # Resume Upload (private non-public storage)
    cv_file = models.FileField(storage=PRIVATE_CV_STORAGE, upload_to=cv_upload_path)
    cv_original_name = models.CharField(max_length=255)
    cv_size_bytes = models.PositiveIntegerField()

    consent_confirmed = models.BooleanField(default=True)
    submitted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-submitted_at']
        verbose_name = 'Career Application'
        verbose_name_plural = 'Career Applications'

    def __str__(self):
        return f'{self.full_name} ({self.email})'
