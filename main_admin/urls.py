from django.urls import path

from . import views

app_name = 'main_admin'

urlpatterns = [
    path('', views.home_landing, name='home_landing'),
    path('company/', views.company, name='company'),
    path('about/', views.company, name='about'),
    path('innovation/', views.innovation, name='innovation'),
    path('work-with-us/', views.work_with_us, name='work_with_us'),
    path('connect/', views.connect, name='connect'),
]
