from django.contrib import admin

from .models import CareerApplication


@admin.register(CareerApplication)
class CareerApplicationAdmin(admin.ModelAdmin):
    list_display = (
        'full_name',
        'email',
        'phone',
        'cv_original_name',
        'submitted_at',
    )
    list_filter = ('submitted_at',)
    search_fields = ('full_name', 'email', 'why_singularis', 'why_good_fit')
    readonly_fields = ('cv_file', 'cv_original_name', 'cv_size_bytes', 'submitted_at')
