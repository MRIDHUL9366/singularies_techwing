from django.shortcuts import render


def home_landing(request):
    """
    Renders the Singularis Software interactive scroll story home landing page.
    """
    return render(request, 'main_page_mridhul.html', {'active_page': 'home'})


def company(request):
    """Renders the Company overview, Vision, Mission, and Core Services page."""
    return render(request, 'company.html', {'active_page': 'company'})


def innovation(request):
    """Renders the Innovation & Technology Architecture page."""
    return render(request, 'innovation.html', {'active_page': 'innovation'})


def work_with_us(request):
    """Renders the Work With Us delivery process & industries page."""
    return render(request, 'work_with_us.html', {'active_page': 'work_with_us'})


def connect(request):
    """Renders the Connect / Let's Talk contact page."""
    return render(request, 'connect.html', {'active_page': 'connect'})
