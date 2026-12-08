import os
import re
import zipfile

from django import forms
from django.core.exceptions import ValidationError

from .models import CareerApplication

MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB
MAX_DOCX_UNCOMPRESSED_BYTES = 25 * 1024 * 1024  # Zip-bomb guard
ALLOWED_RESUME_EXTENSIONS = {'.pdf', '.doc', '.docx'}
ALLOWED_RESUME_CONTENT_TYPES = {
    'application/pdf',
    'application/x-pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/octet-stream',
}


def validate_resume_upload(uploaded_file):
    """Validate extension, size limit (5 MB), and binary signature of PDF/DOC/DOCX uploads."""
    if not uploaded_file:
        raise ValidationError('Please upload your resume (PDF preferred).')

    ext = os.path.splitext(uploaded_file.name or '')[1].lower()
    if ext not in ALLOWED_RESUME_EXTENSIONS:
        raise ValidationError('Invalid file type. Please upload a PDF, DOC, or DOCX resume.')

    content_type = (getattr(uploaded_file, 'content_type', '') or '').split(';')[0].strip().lower()
    if content_type and content_type not in ALLOWED_RESUME_CONTENT_TYPES:
        raise ValidationError('Invalid file content type. Please upload a valid PDF, DOC, or DOCX resume.')

    if uploaded_file.size <= 0:
        raise ValidationError('The uploaded file appears to be empty.')

    if uploaded_file.size > MAX_RESUME_SIZE_BYTES:
        raise ValidationError('Resume exceeds the 5 MB limit. Please upload a smaller file.')

    try:
        uploaded_file.seek(0)
        head = uploaded_file.read(8)
        uploaded_file.seek(0)
    except Exception as exc:
        raise ValidationError('Unable to read the uploaded file.') from exc

    if ext == '.pdf':
        if not head.startswith(b'%PDF-'):
            raise ValidationError('This file does not appear to be a valid PDF document.')
    elif ext == '.doc':
        if not head.startswith(b'\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1'):
            raise ValidationError('This file does not appear to be a valid DOC document.')
    elif ext == '.docx':
        if not head.startswith(b'PK\x03\x04'):
            raise ValidationError('This file does not appear to be a valid DOCX document.')
        try:
            with zipfile.ZipFile(uploaded_file, 'r') as zf:
                names = set(zf.namelist())
                if '[Content_Types].xml' not in names or not any(
                    name.startswith('word/document.xml') for name in names
                ):
                    raise ValidationError('Invalid DOCX structure detected.')
                total_uncompressed = sum(info.file_size for info in zf.infolist())
                if total_uncompressed > MAX_DOCX_UNCOMPRESSED_BYTES:
                    raise ValidationError('Uploaded DOCX archive exceeds safe expansion limits.')
        except zipfile.BadZipFile as exc:
            raise ValidationError('Corrupted or invalid DOCX archive.') from exc
        finally:
            uploaded_file.seek(0)

    return uploaded_file


class CareerApplicationForm(forms.Form):
    """Server-side validation form matching the Work With Us application fields."""

    fullName = forms.CharField(max_length=150, min_length=2)
    emailAddress = forms.EmailField(max_length=254)
    phoneNumber = forms.CharField(max_length=32)
    resume = forms.FileField()
    whySingularis = forms.CharField(max_length=1000, min_length=15)
    whyGoodFit = forms.CharField(max_length=1000, min_length=15)

    def clean_fullName(self):
        val = (self.cleaned_data.get('fullName') or '').strip()
        if len(val) < 2:
            raise ValidationError('Please enter at least 2 characters.')
        return val

    def clean_phoneNumber(self):
        val = (self.cleaned_data.get('phoneNumber') or '').strip()
        if not re.match(r'^[+\d\s().-]+$', val):
            raise ValidationError('Please enter a valid phone number (7 to 15 digits).')
        digits = re.sub(r'\D', '', val)
        if len(digits) < 7 or len(digits) > 15:
            raise ValidationError('Please enter a valid phone number (7 to 15 digits).')
        return val

    def clean_whySingularis(self):
        val = (self.cleaned_data.get('whySingularis') or '').strip()
        if len(val) < 15:
            raise ValidationError('Please write at least 15 characters so we can learn more about you.')
        return val

    def clean_whyGoodFit(self):
        val = (self.cleaned_data.get('whyGoodFit') or '').strip()
        if len(val) < 15:
            raise ValidationError('Please write at least 15 characters so we can learn more about you.')
        return val

    def clean_resume(self):
        return validate_resume_upload(self.cleaned_data.get('resume'))

    def save(self):
        uploaded = self.cleaned_data['resume']
        return CareerApplication.objects.create(
            full_name=self.cleaned_data['fullName'],
            email=self.cleaned_data['emailAddress'],
            phone=self.cleaned_data['phoneNumber'],
            why_singularis=self.cleaned_data['whySingularis'],
            why_good_fit=self.cleaned_data['whyGoodFit'],
            cv_file=uploaded,
            cv_original_name=os.path.basename(uploaded.name or '')[:255],
            cv_size_bytes=uploaded.size,
            consent_confirmed=True,
        )
