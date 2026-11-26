from django.shortcuts import render


def home_landing(request):
    """
    Renders the Singularis Software interactive scroll story home landing page.
    Template location: main_admin/templates/home_landing.html
    """
    return render(request, 'main_page_mridhul.html')
