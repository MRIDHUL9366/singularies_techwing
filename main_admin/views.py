from django.conf import settings
from django.core.mail import EmailMessage
from django.db import transaction
from django.http import JsonResponse
from django.shortcuts import render

from .forms import CareerApplicationForm


def home_landing(request):
    """Renders the Singularis Software interactive scroll story home landing page."""
    return render(request, 'main_page_mridhul.html', {'active_page': 'home'})


def company(request):
    """Renders the About Us / Company overview page."""
    return render(request, 'company.html', {'active_page': 'company'})


def innovation(request):
    """Renders the Innovation & Technology Architecture page."""
    return render(request, 'innovation.html', {'active_page': 'innovation'})


def work_with_us(request):
    """Renders and processes the Work With Us career application page."""
    if request.method == 'POST':
        form = CareerApplicationForm(request.POST, request.FILES)
        if form.is_valid():
            with transaction.atomic():
                application = form.save()

            notify_to = getattr(settings, 'CAREERS_NOTIFICATION_EMAIL', None)
            if notify_to and getattr(settings, 'EMAIL_HOST', ''):
                email_msg = EmailMessage(
                    subject=f'New Career Application — {application.full_name}',
                    body=(
                        f'Name: {application.full_name}\n'
                        f'Email: {application.email}\n'
                        f'Phone: {application.phone}\n\n'
                        f'Why Singularis:\n{application.why_singularis}\n\n'
                        f'Why Good Fit:\n{application.why_good_fit}'
                    ),
                    to=[notify_to],
                    reply_to=[application.email],
                )
                email_msg.send(fail_silently=False)

            return JsonResponse(
                {
                    'ok': True,
                    'application_id': application.pk,
                    'message': (
                        f'Thank you, {application.full_name}. Your details and resume '
                        'have been received by Singularis Software Technologies.'
                    ),
                },
                status=201,
            )

        return JsonResponse(
            {
                'ok': False,
                'message': 'Please check the highlighted fields and try again.',
                'errors': form.errors.get_json_data(),
            },
            status=400,
        )

    return render(request, 'work_with_us.html', {'active_page': 'work_with_us'})


def connect(request):
    """Renders the Connect / Let's Talk contact page."""
    return render(request, 'connect.html', {'active_page': 'connect'})
